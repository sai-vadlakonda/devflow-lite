package com.devflow.repository;

import com.devflow.entity.AuditLog;
import com.devflow.entity.DeploymentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Data access layer for AuditLog entity.
 * Audit logs are immutable – this repository only supports read and create.
 */
@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    /** Full audit history for a single deployment */
    List<AuditLog> findByDeploymentRequestOrderByCreatedAtDesc(DeploymentRequest deploymentRequest);

    /** All audit logs across all deployments (admin view) */
    List<AuditLog> findAllByOrderByCreatedAtDesc();
}
