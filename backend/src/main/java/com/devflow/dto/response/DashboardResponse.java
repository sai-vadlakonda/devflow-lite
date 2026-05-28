package com.devflow.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dashboard analytics response – provides deployment stats counters
 * for the front-end dashboard cards.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private long totalDeployments;
    private long pendingDeployments;
    private long approvedDeployments;
    private long rejectedDeployments;
    private long deployedDeployments;
    private long failedDeployments;
    private long unreadNotifications;
}
