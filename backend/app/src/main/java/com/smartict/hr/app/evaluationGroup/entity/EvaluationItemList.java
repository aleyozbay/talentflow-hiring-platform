package com.smartict.hr.app.evaluationGroup.entity;

import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "evaluation_item_list")
public class EvaluationItemList extends BaseEntity {


    @Column(name = "evaluation_item_id")
    private Long evaluationItemId;
    @Column(name = "evaluation_group_id")
    private Long evaluationGroupId;
}