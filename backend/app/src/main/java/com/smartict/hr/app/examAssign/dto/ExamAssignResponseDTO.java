package com.smartict.hr.app.examAssign.dto;

import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import java.util.List;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ExamAssignResponseDTO extends ResponseDTO {
    private Long id;
    private Long examId;
    private String examName;
    private Long candidateId;
    private String candidateName;
    private LocalDate dueDate;
    private Boolean isCompleted;
    private Integer score;
    private List<AnswerRequestDTO> answers;
    private Integer duration;
    private Integer numberOfQuestions;
    private LocalDateTime createdAt;
    private String examType;
    private LocalDateTime startedAt; // Sınav başlangıç zamanı
}