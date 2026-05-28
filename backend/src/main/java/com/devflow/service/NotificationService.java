package com.devflow.service;

import com.devflow.dto.response.NotificationResponse;
import com.devflow.entity.*;
import com.devflow.exception.ResourceNotFoundException;
import com.devflow.repository.NotificationRepository;
import com.devflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * NotificationService – manages in-app notifications for users.
 *
 * Notifications are created automatically when deployment status changes:
 *  - APPROVED → notify the developer "Your deployment was approved!"
 *  - REJECTED → notify the developer "Your deployment was rejected."
 *  - FAILED   → notify the developer "Deployment has failed."
 *  - DEPLOYED → notify the developer "Successfully deployed!"
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    /**
     * Create a notification for the developer based on deployment status change.
     * Called by DeploymentService after every status update.
     */
    @Transactional
    public void createDeploymentNotification(DeploymentRequest deployment, DeploymentStatus newStatus) {
        User developer = deployment.getCreatedBy();

        String message = buildMessage(deployment, newStatus);
        NotificationType type = mapStatusToNotificationType(newStatus);

        if (message == null) return; // Some statuses don't generate notifications

        Notification notification = Notification.builder()
                .user(developer)
                .deploymentRequest(deployment)
                .message(message)
                .type(type)
                .isRead(false)
                .build();

        notificationRepository.save(notification);
        log.debug("Notification created for user {}: {}", developer.getUsername(), message);
    }

    /** Get all notifications for the current user */
    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications(String username) {
        User user = getUserByUsername(username);
        return notificationRepository.findByUserOrderByCreatedAtDesc(user)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    /** Get unread notification count (for badge display) */
    @Transactional(readOnly = true)
    public long getUnreadCount(String username) {
        User user = getUserByUsername(username);
        return notificationRepository.countByUserAndIsReadFalse(user);
    }

    /** Mark all notifications as read */
    @Transactional
    public void markAllAsRead(String username) {
        User user = getUserByUsername(username);
        notificationRepository.markAllAsReadForUser(user);
    }

    /** Mark a single notification as read */
    @Transactional
    public void markAsRead(Long notificationId, String username) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Notification not found with id: " + notificationId));

        if (!notification.getUser().getUsername().equals(username)) {
            throw new ResourceNotFoundException("Notification not found");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────────

    private String buildMessage(DeploymentRequest d, DeploymentStatus status) {
        return switch (status) {
            case APPROVED -> String.format("✅ Your deployment '%s v%s' to %s has been APPROVED.",
                    d.getProjectName(), d.getVersionNumber(), d.getTargetEnvironment());
            case REJECTED -> String.format("❌ Your deployment '%s v%s' to %s has been REJECTED.",
                    d.getProjectName(), d.getVersionNumber(), d.getTargetEnvironment());
            case DEPLOYED -> String.format("🚀 '%s v%s' has been successfully DEPLOYED to %s.",
                    d.getProjectName(), d.getVersionNumber(), d.getTargetEnvironment());
            case FAILED   -> String.format("⚠️ Deployment of '%s v%s' to %s has FAILED.",
                    d.getProjectName(), d.getVersionNumber(), d.getTargetEnvironment());
            default -> null;
        };
    }

    private NotificationType mapStatusToNotificationType(DeploymentStatus status) {
        return switch (status) {
            case APPROVED -> NotificationType.DEPLOYMENT_APPROVED;
            case REJECTED -> NotificationType.DEPLOYMENT_REJECTED;
            case FAILED   -> NotificationType.DEPLOYMENT_FAILED;
            case DEPLOYED -> NotificationType.DEPLOYMENT_DEPLOYED;
            default       -> NotificationType.GENERAL;
        };
    }

    private User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
    }

    private NotificationResponse toResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId())
                .message(n.getMessage())
                .isRead(n.isRead())
                .type(n.getType())
                .deploymentRequestId(n.getDeploymentRequest() != null
                        ? n.getDeploymentRequest().getId() : null)
                .createdAt(n.getCreatedAt())
                .build();
    }
}
