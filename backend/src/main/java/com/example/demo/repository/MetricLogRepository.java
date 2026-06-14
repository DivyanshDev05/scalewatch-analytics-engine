package com.example.demo.repository;

import com.example.demo.model.MetricLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import java.util.UUID;
import java.util.List;

@Repository
public interface MetricLogRepository extends JpaRepository<MetricLog, UUID> {
  // Spring Data JPA automatically generates all SQL CRUD commands behind the scenes!
  @Query(value = "SELECT * FROM metric_logs ORDER BY id DESC LIMIT 10", nativeQuery = true)
  List<MetricLog> findTop10OrderByIdDesc();

}
