package com.devflow.controller;

import com.devflow.dto.request.DeploymentRequestDTO;
import com.devflow.dto.response.AuditLogResponse;
import com.devflow.dto.response.DeploymentResponse;
import com.devflow.service.AuditLogService;
import com.devflow.service.DeploymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * DeploymentController – CRUD operations for deployment requests.
 *
 * @AuthenticationPrincipal extracts the currently authenticated user
 * from the SecurityContext (set by JwtAuthFilter).
 *
 * RBAC via @PreAuthorize:
 *  - GET endpoints: accessible by ADMIN and DEVELOPER
 *  - POST (create): DEVELOPER and ADMIN
 *  - PUT (update): any authenticated user (service enforces ownership)
 *  - DELETE: any authenticated user (service enforces ownership)
 *  - POST /review: ADMIN only
 */
@RestController
@RequestMapping("/api/deployments")
@RequiredArgsConstructor
public class DeploymentController {

    private final DeploymentService deploymentService;
    private final AuditLogService auditLogService;

    // ─── Developer & Admin Shared ────────────────────────────────────────────────

    /** Get all deployments (admin sees all; developer should use /my) */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DeploymentResponse>> getAllDeployments() {
        return ResponseEntity.ok(deploymentService.getAllDeployments());
    }

    /** Get the current user's own deployments */
    @GetMapping("/my")
    public ResponseEntity<List<DeploymentResponse>> getMyDeployments(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                deploymentService.getMyDeployments(userDetails.getUsername()));
    }

    /** Get a single deployment by ID */
    @GetMapping("/{id}")
    public ResponseEntity<DeploymentResponse> getDeploymentById(@PathVariable Long id) {
        return ResponseEntity.ok(deploymentService.getDeploymentResponseById(id));
    }

    // ─── Developer Operations ────────────────────────────────────────────────────

    /** Create a new deployment request */
    @PostMapping
    @PreAuthorize("hasAnyRole('DEVELOPER', 'ADMIN')")
    public ResponseEntity<DeploymentResponse> createDeployment(
            @Valid @RequestBody DeploymentRequestDTO.Create request,
            @AuthenticationPrincipal UserDetails userDetails) {
        DeploymentResponse response = deploymentService.createDeployment(
                request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /** Update an existing deployment (only creator, only PENDING) */
    @PutMapping("/{id}")
    public ResponseEntity<DeploymentResponse> updateDeployment(
            @PathVariable Long id,
            @Valid @RequestBody DeploymentRequestDTO.Update request,
            @AuthenticationPrincipal UserDetails userDetails) {
        DeploymentResponse response = deploymentService.updateDeployment(
                id, request, userDetails.getUsername());
        return ResponseEntity.ok(response);
    }

    /** Delete a deployment (only creator, only PENDING) */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDeployment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        deploymentService.deleteDeployment(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    // ─── Admin Operations ────────────────────────────────────────────────────────

    /**
     * Admin reviews a deployment: approve, reject, mark deployed/failed.
     * Only accessible by ADMIN role.
     */
    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DeploymentResponse> reviewDeployment(
            @PathVariable Long id,
            @Valid @RequestBody DeploymentRequestDTO.Review request,
            @AuthenticationPrincipal UserDetails userDetails) {
        DeploymentResponse response = deploymentService.reviewDeployment(
                id, request, userDetails.getUsername());
        return ResponseEntity.ok(response);
    }

    // ─── Audit Logs ──────────────────────────────────────────────────────────────

    /** Get audit history for a specific deployment */
    @GetMapping("/{id}/audit-logs")
    public ResponseEntity<List<AuditLogResponse>> getAuditLogs(@PathVariable Long id) {
        return ResponseEntity.ok(auditLogService.getAuditLogsForDeployment(id));
    }
}
