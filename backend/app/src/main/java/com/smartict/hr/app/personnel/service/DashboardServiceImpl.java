package com.smartict.hr.app.personnel.service;

import com.smartict.hr.app.application.repository.ApplicationRepository;
import com.smartict.hr.app.candidate.repository.CandidateRepository;
import com.smartict.hr.app.evaluation.repository.EvaluationItemRepository;
import com.smartict.hr.app.evaluation.repository.EvaluationItemResultRepository;
import com.smartict.hr.app.evaluation.repository.EvaluationRepository;
import com.smartict.hr.app.exam.repository.ExamRepository;
import com.smartict.hr.app.meeting.repository.MeetingRepository;
import com.smartict.hr.app.meetingUsers.repository.MeetingUsersRepository;
import com.smartict.hr.app.personnel.dto.MenuItemCountResponseDTO;
import com.smartict.hr.app.personnel.repository.PersonnelRepository;
import com.smartict.hr.app.question.repository.QuestionRepository;
import org.springframework.stereotype.Service;

@Service
public class DashboardServiceImpl {

    private final PersonnelRepository personnelRepository;
    private final CandidateRepository candidateRepository;
    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final MeetingRepository meetingRepository;
    private final ApplicationRepository applicationRepository;
    private final EvaluationRepository evaluationRepository;
    private final EvaluationItemRepository evaluationItemRepository;
    private final EvaluationItemResultRepository evaluationItemResultRepository;
    private final MeetingUsersRepository meetingUsersRepository;

    public DashboardServiceImpl(
            PersonnelRepository personnelRepository,
            CandidateRepository candidateRepository,
            ExamRepository examRepository,
            QuestionRepository questionRepository,
            MeetingRepository meetingRepository,
            ApplicationRepository applicationRepository,
            EvaluationRepository evaluationRepository,
            EvaluationItemRepository evaluationItemRepository,
            EvaluationItemResultRepository evaluationItemResultRepository,
            MeetingUsersRepository meetingUsersRepository
    ) {
        this.personnelRepository = personnelRepository;
        this.candidateRepository = candidateRepository;
        this.examRepository = examRepository;
        this.questionRepository = questionRepository;
        this.meetingRepository = meetingRepository;
        this.applicationRepository = applicationRepository;
        this.evaluationRepository = evaluationRepository;
        this.evaluationItemRepository = evaluationItemRepository;
        this.evaluationItemResultRepository = evaluationItemResultRepository;
        this.meetingUsersRepository = meetingUsersRepository;
    }


    public MenuItemCountResponseDTO getAdminMenuItemCounts() {

        MenuItemCountResponseDTO dto = new MenuItemCountResponseDTO();

        dto.setPersonnelCount(personnelRepository.countByIsDeletedFalse());
        dto.setCandidateCount(candidateRepository.countByIsDeletedFalse());
        dto.setExamCount(examRepository.countByIsDeletedFalse());
        dto.setQuestionCount(questionRepository.countByIsDeletedFalse());
        dto.setMeetingCount(meetingRepository.countByIsDeletedFalse());
        dto.setApplicationCount(applicationRepository.countByIsDeletedFalse());
        dto.setEvaluationCount(evaluationItemRepository.countByIsDeletedFalse());

        return dto;
    }


    public MenuItemCountResponseDTO getPersonnelMenuItemCounts(Long personnelId) {

        MenuItemCountResponseDTO dto = new MenuItemCountResponseDTO();
        dto.setPersonnelCount(personnelRepository.countByIsDeletedFalse());
        dto.setCandidateCount(candidateRepository.countByIsDeletedFalse());
        dto.setExamCount(examRepository.countByIsDeletedFalse());
        dto.setQuestionCount(questionRepository.countByIsDeletedFalse());
        dto.setEvaluationCount(evaluationItemResultRepository.countByPersonnel_Id(personnelId));
        dto.setMeetingCount(meetingUsersRepository.countByUser_Id(personnelId));

        return dto;
    }
}
