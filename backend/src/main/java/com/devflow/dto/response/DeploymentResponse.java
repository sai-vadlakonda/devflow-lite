package com.devflow.dto.response;

import com.devflow.entity.DeploymentStatus;
import com.devflow.entity.Environment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Response DTO for DeploymentRequest.
 * We return this instead of the entity directly to:
 *  1. Avoid circular JSON serialization (entity relationships)
 *  2. Control exactly what fields are exposed
 *  3. Keep the API contract stable even if entity changes
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeploymentResponse {

    private Long id;
    private String projectName;
    private String versionNumber;
    private String deploymentNotes;
    private Environment targetEnvironment;
    private DeploymentStatus status;
    private String reviewNotes;

    // Flattened from User entity (avoid sending full user object)
    private Long createdByUserId;
    private String createdByUsername;
    private String createdByFullName;

    private Long reviewedByUserId;
    private String reviewedByUsername;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
