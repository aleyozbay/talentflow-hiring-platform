package com.smartict.hr.app.application.entity;


import com.smartict.hr.app.application.constant.ApplicationStatusEnum;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.Date;
import java.util.List;

@Getter
@Setter
@Entity
@Table
@NoArgsConstructor
@AllArgsConstructor
public class Application extends BaseEntity {
    @Column(columnDefinition = "bigint[]")
    @JdbcTypeCode(SqlTypes.ARRAY)
    @ElementCollection
    private List<Long> candidates;
    private String applicationTitle;
    @Enumerated(EnumType.STRING)
    private ApplicationStatusEnum applicationStatus;
    private Date applicationDate;
    private Long applicationType;
    private String applicationDetails;
}
