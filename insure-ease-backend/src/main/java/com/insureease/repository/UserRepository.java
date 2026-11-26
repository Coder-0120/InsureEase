package com.insureease.repository;

import com.insureease.entity.User;
import com.insureease.enums.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
    java.util.List<User> findByCorporateClientId(Long corporateClientId);
    java.util.List<User> findDistinctByRolesName(RoleName roleName);
    long countDistinctByRolesName(RoleName roleName);
}
