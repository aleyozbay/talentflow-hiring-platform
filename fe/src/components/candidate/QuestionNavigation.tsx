"use client";

import React from "react";

interface QuestionNavigationProps {
    total: number;
    current: number;
    savedQuestions: Set<number>;
    answeredQuestions: Record<string, string>;
    questions: any[];
    onNavigate: (pageNum: number) => void;
}

export const QuestionNavigation: React.FC<QuestionNavigationProps> = ({
    total,
    current,
    savedQuestions,
    answeredQuestions,
    questions,
    onNavigate
}) => {
    return (
        <div className="flex flex-wrap justify-center gap-2 py-4">
            {Array.from({ length: total }, (_, i) => i + 1).map((pageNum) => {
                const question = questions[pageNum - 1];
                const isCurrent = pageNum === current;
                const isSaved = savedQuestions.has(question.id);
                const isAnswered = !!answeredQuestions[question.id.toString()];

                return (
                    <button
                        key={pageNum}
                        onClick={() => onNavigate(pageNum)}
                        className={`relative h-10 w-10 flex items-center justify-center rounded-xl text-sm font-bold transition-all duration-200 border-2 ${isCurrent
                                ? "bg-blue-600 text-white border-blue-600 shadow-md scale-110"
                                : isSaved
                                    ? "bg-green-500 text-white border-green-500 hover:bg-green-600"
                                    : isAnswered
                                        ? "bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-200"
                                        : "bg-white text-gray-400 border-gray-200 hover:border-gray-300"
                            }`}
                        title={`Soru ${pageNum}`}
                    >
                        {pageNum}
                        {isSaved && (
                            <span className="absolute -top-1 -right-1 bg-white text-green-600 rounded-full text-[10px] w-4 h-4 flex items-center justify-center border border-green-500 shadow-sm">
                                ✓
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
};
