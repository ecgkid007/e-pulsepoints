import { useState, useCallback } from 'react';

export const usePremiumExam = () => {
  const [isExamOpen, setIsExamOpen] = useState(false);

  const openExam = useCallback(() => {
    setIsExamOpen(true);
  }, []);

  const closeExam = useCallback(() => {
    setIsExamOpen(false);
  }, []);

  return {
    isExamOpen,
    openExam,
    closeExam
  };
};