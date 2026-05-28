package com.devflow.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * In-app notification sent to a user when a deployment status changes.
 *
 * Triggered automatically by the service layer whenever:
 *  - A deployment is approved → notify the developer
 *  - A deployment is rejected → notify the developer
 *  - A deployment fails       → notify the developer
 */
@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String message;

    @Column(nullable = false)
    @Builder.Default
    private boolean isRead = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationType type;

    // ─── Relationships ──────────────────────────────────────────────────────────

    /** The user who receives this notification */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    /** The deployment this notification refers to */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deployment_request_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private DeploymentRequest deploymentRequest;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
