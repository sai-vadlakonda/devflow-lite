package com.devflow.service;

import com.devflow.dto.request.DeploymentRequestDTO;
import com.devflow.dto.response.DeploymentResponse;
import com.devflow.entity.*;
import com.devflow.exception.BadRequestException;
import com.devflow.exception.ResourceNotFoundException;
import com.devflow.exception.UnauthorizedActionException;
import com.devflow.repository.DeploymentRequestRepository;
import com.devflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * DeploymentService – all business logic for deployment requests.
 *
 * Key rules:
 *  - Only DEVELOPER can create deployment requests
 *  - Developers can only edit/delete their OWN PENDING deployments
 *  - Only ADMIN can approve/reject/update status
 *  - Once approved, developers cannot modify the request
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DeploymentService {

    private final DeploymentRequestRepository deploymentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final NotificationService notificationService;

    // ─── Developer Operations ────────────────────────────────────────────────────

    /**
     * Create a new deployment request.
     * Sets initial status as PENDING and records an audit log entry.
     */
    @Transactional
    public DeploymentResponse createDeployment(
            DeploymentRequestDTO.Create request,
            String username) {

        User developer = getUserByUsername(username);

        DeploymentRequest deployment = DeploymentRequest.builder()
                .projectName(request.getProjectName())
                .versionNumber(request.getVersionNumber())
                .deploymentNotes(request.getDeploymentNotes())
                .targetEnvironment(request.getTargetEnvironment())
                .status(DeploymentStatus.PENDING)
                .createdBy(developer)
                .build();

        DeploymentRequest saved = deploymentRepository.save(deployment);

        // Record audit log
        auditLogService.log(
                saved,
                developer,
                "DEPLOYMENT_CREATED",
                "Deployment request created for " + saved.getProjectName() + " v" + saved.getVersionNumber(),
                null,
                DeploymentStatus.PENDING
        );

        log.info("Deployment created: id={}, project={}, by={}", saved.getId(),
                saved.getProjectName(), username);

        return toResponse(saved);
    }

    /**
     * Update a deployment request.
     * Only allowed if:
     *  - The requesting user is the creator
     *  - The deployment is still PENDING
     */
    @Transactional
    public DeploymentResponse updateDeployment(
            Long deploymentId,
            DeploymentRequestDTO.Update request,
            String username) {

        DeploymentRequest deployment = getDeploymentById(deploymentId);
        User user = getUserByUsername(username);

        // Authorization check: only the creator can update
        if (!deployment.getCreatedBy().getUsername().equals(username)) {
            throw new UnauthorizedActionException("You can only update your own deployment requests");
        }

        // Business rule: can only update PENDING deployments
        if (deployment.getStatus() != DeploymentStatus.PENDING) {
            throw new BadRequestException("Cannot update deployment with status: " + deployment.getStatus());
        }

        // Apply partial updates (only update fields that were provided)
        if (request.getProjectName() != null) deployment.setProjectName(request.getProjectName());
        if (request.getVersionNumber() != null) deployment.setVersionNumber(request.getVersionNumber());
        if (request.getDeploymentNotes() != null) deployment.setDeploymentNotes(request.getDeploymentNotes());
        if (request.getTargetEnvironment() != null) deployment.setTargetEnvironment(request.getTargetEnvironment());

        DeploymentRequest updated = deploymentRepository.save(deployment);

        auditLogService.log(updated, user, "DEPLOYMENT_UPDATED", "Deployment request updated", null, null);

        return toResponse(updated);
    }

    /**
     * Delete a deployment request.
     * Only the creator can delete, and only when status is PENDING.
     */
    @Transactional
    public void deleteDeployment(Long deploymentId, String username) {

        DeploymentRequest deployment = getDeploymentById(deploymentId);

        if (!deployment.getCreatedBy().getUsername().equals(username)) {
            throw new UnauthorizedActionException("You can only delete your own deployment requests");
        }

        if (deployment.getStatus() != DeploymentStatus.PENDING) {
            throw new BadRequestException("Cannot delete deployment with status: " + deployment.getStatus());
        }

        deploymentRepository.delete(deployment);
        log.info("Deployment deleted: id={}, by={}", deploymentId, username);
    }

    // ─── Read Operations ─────────────────────────────────────────────────────────

    /** All deployments – admin view */
    @Transactional(readOnly = true)
    public List<DeploymentResponse> getAllDeployments() {
        return deploymentRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    /** Deployments created by a specific developer */
    @Transactional(readOnly = true)
    public List<DeploymentResponse> getMyDeployments(String username) {
        User user = getUserByUsername(username);
        return deploymentRepository.findByCreatedByOrderByCreatedAtDesc(user).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    /** Get single deployment by ID */
    @Transactional(readOnly = true)
    public DeploymentResponse getDeploymentResponseById(Long id) {
        return toResponse(getDeploymentById(id));
    }

    // ─── Admin Operations ────────────────────────────────────────────────────────

    /**
     * Admin reviews a deployment: approve, reject, mark deployed, or failed.
     * Creates audit log and sends notification to developer.
     */
    @Transactional
    public DeploymentResponse reviewDeployment(
            Long deploymentId,
            DeploymentRequestDTO.Review request,
            String adminUsername) {

        DeploymentRequest deployment = getDeploymentById(deploymentId);
        User admin = getUserByUsername(adminUsername);

        DeploymentStatus previousStatus = deployment.getStatus();
        DeploymentStatus newStatus = request.getStatus();

        // Validate state transitions
        validateStatusTransition(previousStatus, newStatus);

        deployment.setStatus(newStatus);
        deployment.setReviewedBy(admin);
        if (request.getReviewNotes() != null) {
            deployment.setReviewNotes(request.getReviewNotes());
        }

        DeploymentRequest updated = deploymentRepository.save(deployment);

        // Audit log the status change
        auditLogService.log(
                updated,
                admin,
                "STATUS_CHANGED",
                "Status changed from " + previousStatus + " to " + newStatus,
                previousStatus,
                newStatus
        );

        // Send notification to the developer
        notificationService.createDeploymentNotification(updated, newStatus);

        log.info("Deployment {} status changed: {} → {} by admin {}",
                deploymentId, previousStatus, newStatus, adminUsername);

        return toResponse(updated);
    }

    // ─── Internal Helpers ────────────────────────────────────────────────────────

    private void validateStatusTransition(DeploymentStatus from, DeploymentStatus to) {
        // Define allowed transitions
        boolean valid = switch (from) {
            case PENDING  -> to == DeploymentStatus.APPROVED || to == DeploymentStatus.REJECTED;
            case APPROVED -> to == DeploymentStatus.DEPLOYED || to == DeploymentStatus.REJECTED;
            case DEPLOYED -> to == DeploymentStatus.FAILED;
            default -> false;
        };

        if (!valid) {
            throw new BadRequestException(
                    "Invalid status transition: " + from + " → " + to);
        }
    }

    public DeploymentRequest getDeploymentById(Long id) {
        return deploymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Deployment not found with id: " + id));
    }

    private User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found: " + username));
    }

    /** Map entity to DTO – never expose JPA entities directly in API responses */
    public DeploymentResponse toResponse(DeploymentRequest d) {
        return DeploymentResponse.builder()
                .id(d.getId())
                .projectName(d.getProjectName())
                .versionNumber(d.getVersionNumber())
                .deploymentNotes(d.getDeploymentNotes())
                .targetEnvironment(d.getTargetEnvironment())
                .status(d.getStatus())
                .reviewNotes(d.getReviewNotes())
                .createdByUserId(d.getCreatedBy().getId())
                .createdByUsername(d.getCreatedBy().getUsername())
                .createdByFullName(d.getCreatedBy().getFullName())
                .reviewedByUserId(d.getReviewedBy() != null ? d.getReviewedBy().getId() : null)
                .reviewedByUsername(d.getReviewedBy() != null ? d.getReviewedBy().getUsername() : null)
                .createdAt(d.getCreatedAt())
                .updatedAt(d.getUpdatedAt())
                .build();
    }
}
