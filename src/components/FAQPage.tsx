import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Search, HelpCircle, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface FAQPageProps {
  onBack?: () => void;
}

const FAQPage: React.FC<FAQPageProps> = ({ onBack }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const faqData: FAQItem[] = [
    {
      id: 'q1',
      question: 'What is E-PulsePoints?',
      answer: 'E-PulsePoints is a comprehensive ECG learning platform designed for healthcare professionals and students. It offers interactive lessons, ECG simulators, algorithms, and community features to help master cardiac rhythm interpretation.',
      category: 'General'
    },
    {
      id: 'q2',
      question: 'How do I earn XP and gems?',
      answer: 'You earn XP (experience points) and gems by completing lessons, passing quizzes, practicing with the ECG Simulator, finishing daily tasks, and participating in community challenges. XP helps you level up, while gems can be used in the shop.',
      category: 'Rewards'
    },
    {
      id: 'q3',
      question: 'What are hearts and how do they work?',
      answer: 'Hearts represent your lives in the app. You start with 5 hearts. You lose one heart when you answer a question incorrectly. Hearts automatically restore at midnight, or you can purchase heart refills from the shop using gems.',
      category: 'Rewards'
    },
    {
      id: 'q4',
      question: 'How do I use the ECG Simulator?',
      answer: 'Navigate to the Practice section and select ECG Simulator. Choose a category (Rhythms, STEMI, etc.), then analyze the ECG strip and answer the questions. You\'ll receive immediate feedback and educational content.',
      category: 'Features'
    },
    {
      id: 'q5',
      question: 'Can I access content offline?',
      answer: 'Yes! Once you\'ve loaded lessons and ECG content, they are cached locally on your device. You can continue learning even without an internet connection. Progress will sync when you\'re back online.',
      category: 'Technical'
    },
    {
      id: 'q6',
      question: 'Is the content medically accurate?',
      answer: 'Absolutely. All content is aligned with AHA (American Heart Association), ACLS, and BLS guidelines. Our material is reviewed by certified cardiologists and regularly updated to reflect current medical standards.',
      category: 'Medical'
    },
    {
      id: 'q7',
      question: 'How do daily tasks work?',
      answer: 'Daily tasks refresh every 24 hours at midnight. Complete them to earn bonus XP and gems. Tasks include activities like completing lessons, practicing ECG recognition, and engaging with the community.',
      category: 'Features'
    },
    {
      id: 'q8',
      question: 'What are achievements and badges?',
      answer: 'Achievements are special milestones you unlock by reaching specific goals (e.g., 7-day streak, perfect quiz score). Each achievement grants you a badge and bonus rewards. Check your Progress tab to see all available achievements.',
      category: 'Rewards'
    },
    {
      id: 'q9',
      question: 'How do I delete my account?',
      answer: 'Go to the secondary menu (top-right), then tap "Delete Account" under the Profile section. Note: This action is irreversible and will permanently delete all your progress and data.',
      category: 'Account'
    },
    {
      id: 'q10',
      question: 'Can I use this for CME/CEU credits?',
      answer: 'E-PulsePoints is an educational tool and does not currently offer CME/CEU credits. However, the knowledge and skills you gain are clinically applicable and follow evidence-based guidelines.',
      category: 'Medical'
    },
    {
      id: 'q11',
      question: 'What devices are supported?',
      answer: 'E-PulsePoints works on iOS, Android, and web browsers. For the best experience, we recommend using the mobile app. The app requires iOS 13+ or Android 8.0+ and works on tablets.',
      category: 'Technical'
    },
    {
      id: 'q12',
      question: 'How do I report a bug or issue?',
      answer: 'Contact our support team at support@ecgkid.com. Please include details about the issue, your device type, and screenshots if possible. We typically respond within 24-48 hours.',
      category: 'Support'
    }
  ];

  const filteredFAQs = faqData.filter(faq =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = Array.from(new Set(faqData.map(faq => faq.category)));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500 p-4 sticky top-0 z-10 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-3">
            {onBack && (
              <button
                onClick={onBack}
                className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-all backdrop-blur-sm"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div className="flex items-center gap-2 flex-1">
              <HelpCircle className="w-6 h-6 text-white" />
              <h1 className="text-white font-black text-xl">Frequently Asked Questions</h1>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-white/50 text-gray-800 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {/* Category badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSearchQuery(category)}
              className="bg-white px-4 py-2 rounded-full text-sm font-semibold text-gray-700 hover:bg-purple-100 hover:text-purple-700 transition-all shadow-sm"
            >
              {category}
            </button>
          ))}
        </div>

        {/* FAQ Items */}
        {filteredFAQs.length > 0 ? (
          <div className="space-y-3">
            {filteredFAQs.map((faq) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-2 border-gray-200 hover:border-purple-300 transition-all shadow-sm hover:shadow-lg overflow-hidden">
                  <button
                    onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                    className="w-full text-left"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">
                              {faq.category}
                            </span>
                          </div>
                          <h3 className="font-bold text-gray-900 text-base mb-2">
                            {faq.question}
                          </h3>
                          <AnimatePresence>
                            {expandedId === faq.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                              >
                                <p className="text-gray-700 text-sm leading-relaxed">
                                  {faq.answer}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <div className="flex-shrink-0">
                          {expandedId === faq.id ? (
                            <ChevronUp className="w-5 h-5 text-purple-600" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </button>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="border-2 border-gray-200">
            <CardContent className="p-8 text-center">
              <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No questions found matching your search.</p>
              <Button
                onClick={() => setSearchQuery('')}
                variant="outline"
                className="mt-4"
              >
                Clear search
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Contact Support Card */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="p-6 text-center">
            <h3 className="font-black text-gray-900 text-lg mb-2">Still have questions?</h3>
            <p className="text-gray-600 text-sm mb-4">
              Our support team is here to help you 24/7
            </p>
            <Button
              onClick={() => window.location.href = 'mailto:support@ecgkid.com'}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold rounded-xl"
            >
              Contact Support
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FAQPage;
