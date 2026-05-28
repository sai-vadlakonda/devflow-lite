package com.devflow.dto.response;

import com.devflow.entity.DeploymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/** Response DTO for AuditLog entries */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuditLogResponse {
    private Long id;
    private String action;
    private String details;
    private DeploymentStatus previousStatus;
    private DeploymentStatus newStatus;
    private Long deploymentRequestId;
    private String projectName;
    private String performedByUsername;
    private LocalDateTime createdAt;
}
