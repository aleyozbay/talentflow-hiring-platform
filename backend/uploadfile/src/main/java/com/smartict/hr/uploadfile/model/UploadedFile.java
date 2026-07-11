package com.smartict.hr.uploadfile.model;

import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_cv")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UploadedFile extends BaseEntity {

    @Column(name= "user_id")
    private Long userId;

    @Column(name = "file_path", nullable = false)
    private String filePath;
}
