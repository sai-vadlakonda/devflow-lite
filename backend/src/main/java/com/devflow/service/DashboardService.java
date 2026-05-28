package com.devflow.service;

import com.devflow.dto.response.DashboardResponse;
import com.devflow.entity.DeploymentStatus;
import com.devflow.entity.Role;
import com.devflow.entity.User;
import com.devflow.exception.ResourceNotFoundException;
import com.devflow.repository.DeploymentRequestRepository;
import com.devflow.repository.NotificationRepository;
import com.devflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * DashboardService – aggregates metrics for the dashboard.
 *
 * ADMIN sees platform-wide stats (all deployments).
 * DEVELOPER sees only their own stats.
 */
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final DeploymentRequestRepository deploymentRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        if (user.getRole() == Role.ADMIN) {
            return getAdminDashboard(user);
        } else {
            return getDeveloperDashboard(user);
        }
    }

    /** Admin sees all platform deployments */
    private DashboardResponse getAdminDashboard(User admin) {
        return DashboardResponse.builder()
                .totalDeployments(deploymentRepository.count())
                .pendingDeployments(deploymentRepository.countByStatus(DeploymentStatus.PENDING))
                .approvedDeployments(deploymentRepository.countByStatus(DeploymentStatus.APPROVED))
                .rejectedDeployments(deploymentRepository.countByStatus(DeploymentStatus.REJECTED))
                .deployedDeployments(deploymentRepository.countByStatus(DeploymentStatus.DEPLOYED))
                .failedDeployments(deploymentRepository.countByStatus(DeploymentStatus.FAILED))
                .unreadNotifications(notificationRepository.countByUserAndIsReadFalse(admin))
                .build();
    }

    /** Developer sees only their own deployment stats */
    private DashboardResponse getDeveloperDashboard(User developer) {
        return DashboardResponse.builder()
                .totalDeployments(deploymentRepository.countByCreatedBy(developer))
                .pendingDeployments(deploymentRepository.countByCreatedByAndStatus(developer, DeploymentStatus.PENDING))
                .approvedDeployments(deploymentRepository.countByCreatedByAndStatus(developer, DeploymentStatus.APPROVED))
                .rejectedDeployments(deploymentRepository.countByCreatedByAndStatus(developer, DeploymentStatus.REJECTED))
                .deployedDeployments(deploymentRepository.countByCreatedByAndStatus(developer, DeploymentStatus.DEPLOYED))
                .failedDeployments(deploymentRepository.countByCreatedByAndStatus(developer, DeploymentStatus.FAILED))
                .unreadNotifications(notificationRepository.countByUserAndIsReadFalse(developer))
                .build();
    }
}
