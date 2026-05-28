package com.devflow.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Audit log entry – immutable record of every state change in the system.
 *
 * Captures:
 *  - WHO performed the action (performedBy)
 *  - WHAT deployment it affected (deploymentRequest)
 *  - WHAT action was taken (action)
 *  - WHEN it happened (createdAt)
 *  - Additional details (details)
 *
 * Note: audit logs are append-only – never deleted or updated.
 */
@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Human-readable description of the action, e.g. "DEPLOYMENT_CREATED" */
    @Column(nullable = false, length = 100)
    private String action;

    /** Optional extra detail, e.g. "Status changed from PENDING to APPROVED" */
    @Column(length = 500)
    private String details;

    /** Previous status (for status-change events) */
    @Enumerated(EnumType.STRING)
    private DeploymentStatus previousStatus;

    /** New status after the change */
    @Enumerated(EnumType.STRING)
    private DeploymentStatus newStatus;

    // ─── Relationships ──────────────────────────────────────────────────────────

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "performed_by_user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User performedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deployment_request_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private DeploymentRequest deploymentRequest;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
