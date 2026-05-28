package com.devflow.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Core entity representing a deployment request in the workflow.
 *
 * Lifecycle:
 *  PENDING → APPROVED → DEPLOYED
 *  PENDING → REJECTED
 *  DEPLOYED → FAILED (if post-deploy issues occur)
 *
 * Relationships:
 *  - ManyToOne with User (createdBy)
 *  - ManyToOne with User (reviewedBy – the admin who approved/rejected)
 *  - OneToMany with AuditLog
 *  - OneToMany with Notification
 */
@Entity
@Table(name = "deployment_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeploymentRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String projectName;

    @Column(nullable = false, length = 30)
    private String versionNumber;

    @Column(length = 1000)
    private String deploymentNotes;

    /**
     * Target environment where this deployment will be pushed.
     * Typical progression: DEV → QA → UAT → PROD
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Environment targetEnvironment;

    /**
     * Workflow status of this deployment request.
     * Starts as PENDING, admin moves it forward.
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private DeploymentStatus status = DeploymentStatus.PENDING;

    /** Optional notes added by the admin when reviewing */
    @Column(length = 500)
    private String reviewNotes;

    // ─── Relationships ──────────────────────────────────────────────────────────

    /** Developer who submitted this deployment request */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User createdBy;

    /** Admin who reviewed (approved/rejected) this request */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by_user_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User reviewedBy;

    @OneToMany(mappedBy = "deploymentRequest", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<AuditLog> auditLogs;

    @OneToMany(mappedBy = "deploymentRequest", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Notification> notifications;

    // ─── Timestamps ─────────────────────────────────────────────────────────────

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
