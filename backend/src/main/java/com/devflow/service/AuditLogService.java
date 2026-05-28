package com.devflow.service;

import com.devflow.dto.response.AuditLogResponse;
import com.devflow.entity.AuditLog;
import com.devflow.entity.DeploymentRequest;
import com.devflow.entity.DeploymentStatus;
import com.devflow.entity.User;
import com.devflow.exception.ResourceNotFoundException;
import com.devflow.repository.AuditLogRepository;
import com.devflow.repository.DeploymentRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * AuditLogService – creates and retrieves audit trail entries.
 *
 * Audit logs are append-only: they are created when actions occur,
 * never updated or deleted. This provides an immutable history.
 */
@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final DeploymentRequestRepository deploymentRepository;

    /**
     * Creates an audit log entry for a deployment action.
     * Called internally by other services whenever significant changes occur.
     */
    @Transactional
    public void log(
            DeploymentRequest deployment,
            User performedBy,
            String action,
            String details,
            DeploymentStatus previousStatus,
            DeploymentStatus newStatus) {

        AuditLog entry = AuditLog.builder()
                .deploymentRequest(deployment)
                .performedBy(performedBy)
                .action(action)
                .details(details)
                .previousStatus(previousStatus)
                .newStatus(newStatus)
                .build();

        auditLogRepository.save(entry);
    }

    /** Get all audit logs for a specific deployment */
    @Transactional(readOnly = true)
    public List<AuditLogResponse> getAuditLogsForDeployment(Long deploymentId) {
        DeploymentRequest deployment = deploymentRepository.findById(deploymentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Deployment not found with id: " + deploymentId));

        return auditLogRepository.findByDeploymentRequestOrderByCreatedAtDesc(deployment)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    /** Get all audit logs across the system (admin view) */
    @Transactional(readOnly = true)
    public List<AuditLogResponse> getAllAuditLogs() {
        return auditLogRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private AuditLogResponse toResponse(AuditLog log) {
        return AuditLogResponse.builder()
                .id(log.getId())
                .action(log.getAction())
                .details(log.getDetails())
                .previousStatus(log.getPreviousStatus())
                .newStatus(log.getNewStatus())
                .deploymentRequestId(log.getDeploymentRequest().getId())
                .projectName(log.getDeploymentRequest().getProjectName())
                .performedByUsername(log.getPerformedBy().getUsername())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
