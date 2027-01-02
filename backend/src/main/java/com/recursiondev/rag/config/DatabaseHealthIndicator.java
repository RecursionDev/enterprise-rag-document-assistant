
package com.recursiondev.rag.config;

import org.springframework.boot.actuate.health.Health;
import org.springframework.boot.actuate.health.HealthIndicator;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component("databaseConnectivity")
public class DatabaseHealthIndicator
        implements HealthIndicator {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseHealthIndicator(
            JdbcTemplate jdbcTemplate) {

        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Health health() {

        try {
            Integer result =
                    jdbcTemplate.queryForObject(
                            "SELECT 1",
                            Integer.class
                    );

            if (result != null && result == 1) {
                return Health.up().build();
            }

            return Health.down().build();

        } catch (Exception ex) {
            return Health.down().build();
        }
    }
}
