package com.example.aicounseling.repository;

import com.example.aicounseling.entity.CounselingSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CounselingSessionRepository extends JpaRepository<CounselingSession, Long> {
    List<CounselingSession> findByRoomId(String roomId);
}
