package com.devflow.dto.request;

import com.devflow.entity.DeploymentStatus;
import com.devflow.entity.Environment;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * DTOs for deployment request endpoints.
 */
public class DeploymentRequestDTO {

    /**
     * Payload for creating a new deployment request.
     * Sent by a DEVELOPER.
     */
    @Data
    public static class Create {

        @NotBlank(message = "Project name is required")
        @Size(max = 100, message = "Project name must not exceed 100 characters")
        private String projectName;

        @NotBlank(message = "Version number is required")
        @Size(max = 30, message = "Version must not exceed 30 characters")
        private String versionNumber;

        @Size(max = 1000, message = "Notes must not exceed 1000 characters")
        private String deploymentNotes;

        @NotNull(message = "Target environment is required")
        private Environment targetEnvironment;
    }

    /**
     * Payload for updating an existing deployment request.
     * Only allowed while status is PENDING.
     */
    @Data
    public static class Update {

        @Size(max = 100)
        private String projectName;

        @Size(max = 30)
        private String versionNumber;

        @Size(max = 1000)
        private String deploymentNotes;

        private Environment targetEnvironment;
    }

    /**
     * Payload for an ADMIN reviewing (approving/rejecting/updating status).
     */
    @Data
    public static class Review {

        @NotNull(message = "Status is required")
        private DeploymentStatus status;

        @Size(max = 500, message = "Review notes must not exceed 500 characters")
        private String reviewNotes;
    }
}
