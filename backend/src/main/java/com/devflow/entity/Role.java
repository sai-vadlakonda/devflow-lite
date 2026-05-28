package com.devflow.entity;

/**
 * Platform roles for Role-Based Access Control (RBAC).
 *
 * ADMIN     – Full control: approve, reject, update deployment status
 * DEVELOPER – Create, update, delete own deployment requests
 */
public enum Role {
    ADMIN,
    DEVELOPER
}
