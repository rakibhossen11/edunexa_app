import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import api from '../services/api';

const QuizScreen = ({ route, navigation }) => {
  const { subject } = route.params || { subject: 'Math' };
  const [quizzes, setQuizzes] = useState([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [sound, setSound] = useState(null);

  const { user, token } = useSelector(state => state.auth);

  // Initialize audio
  useEffect(() => {
    setupAudio();
    
    return () => {
      // Cleanup sound when component unmounts
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, []);

  useEffect(() => {
    fetchQuizzes();
    
    // Timer for time spent
    const timer = setInterval(() => {
      setTimeSpent(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [subject]);

  // Setup audio configuration
  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.log('Audio setup error:', error);
    }
  };

  // Play sound function
  const playSound = async (type) => {
    try {
      // Stop any currently playing sound
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
      }

      let soundObject;
      
      switch (type) {
        case 'correct':
          // Positive beep for correct answer
          soundObject = await Audio.Sound.createAsync(
            require('../assets/sounds/correct.mp3') // You can add this file later
          );
          break;
        case 'wrong':
          // Negative beep for wrong answer
          soundObject = await Audio.Sound.createAsync(
            require('../assets/sounds/wrong.mp3') // You can add this file later
          );
          break;
        case 'finish':
          // Celebration sound for quiz completion
          soundObject = await Audio.Sound.createAsync(
            require('../assets/sounds/finish.mp3') // You can add this file later
          );
          break;
        case 'click':
          // Simple click sound
          soundObject = await Audio.Sound.createAsync(
            require('../assets/sounds/click.mp3') // You can add this file later
          );
          break;
        case 'next':
          // Sound for moving to next question
          soundObject = await Audio.Sound.createAsync(
            require('../assets/sounds/next.mp3') // You can add this file later
          );
          break;
        default:
          return;
      }

      const { sound: newSound } = soundObject;
      setSound(newSound);
      
      await newSound.playAsync();
      
      // Clean up after sound finishes playing
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          newSound.unloadAsync();
        }
      });
    } catch (error) {
      console.log('Sound error:', error);
      // Fallback to system sounds if custom sounds fail
      playSystemSound(type);
    }
  };

  // Fallback system sounds using Expo AV
  const playSystemSound = async (type) => {
    try {
      let soundConfig;
      
      switch (type) {
        case 'correct':
          // High-pitched positive sound
          soundConfig = {
            uri: 'https://assets.mixkit.co/sfx/preview/mixkit-correct-answer-tone-2870.mp3'
          };
          break;
        case 'wrong':
          // Low-pitched negative sound
          soundConfig = {
            uri: 'https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.mp3'
          };
          break;
        case 'finish':
          // Celebration sound
          soundConfig = {
            uri: 'https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3'
          };
          break;
        case 'click':
          // Simple click
          soundConfig = {
            uri: 'https://assets.mixkit.co/sfx/preview/mixkit-select-click-1109.mp3'
          };
          break;
        case 'next':
          // Transition sound
          soundConfig = {
            uri: 'https://assets.mixkit.co/sfx/preview/mixkit-software-interface-start-2574.mp3'
          };
          break;
        default:
          return;
      }

      const { sound: newSound } = await Audio.Sound.createAsync(soundConfig);
      await newSound.playAsync();
      
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          newSound.unloadAsync();
        }
      });
    } catch (error) {
      console.log('System sound error:', error);
      // Final fallback - use simple beep tones
      playBeepSound(type);
    }
  };

  // Simple beep sounds as final fallback
  const playBeepSound = (type) => {
    // This is a very basic implementation
    // In a real app, you might use a different approach for beeps
    console.log(`Playing ${type} sound (beep fallback)`);
    
    // You can implement vibration or other feedback here
    // For now, we'll just log the sound type
  };

  const fetchQuizzes = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching quizzes for subject:', subject);
      
      const response = await api.get(`/quiz/${subject}`);
      console.log('API Response:', response.data);
      
      let quizzesData = [];
      
      if (response.data.quizzes) {
        quizzesData = response.data.quizzes;
      } else if (response.data.data && response.data.data.quizzes) {
        quizzesData = response.data.data.quizzes;
      } else if (Array.isArray(response.data)) {
        quizzesData = response.data;
      } else if (response.data.count && response.data.quizzes) {
        quizzesData = response.data.quizzes;
      }
      
      console.log('Extracted quizzes:', quizzesData);
      
      if (quizzesData && quizzesData.length > 0) {
        const processedQuizzes = quizzesData.map(quiz => ({
          ...quiz,
          options: safeParseOptions(quiz.options)
        }));
        
        console.log('Processed quizzes:', processedQuizzes);
        setQuizzes(processedQuizzes);
        
        // Play loading complete sound
        playSound('click');
      } else {
        console.log('No quizzes found, using sample data');
        loadSampleQuizzes();
      }
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      console.log('API failed, using sample data');
      loadSampleQuizzes();
    } finally {
      setIsLoading(false);
    }
  };

  // Load sample quizzes if API fails
  const loadSampleQuizzes = () => {
    const sampleQuizzes = [
      {
        id: 1,
        subject: subject || 'Math',
        question: 'What is 2 + 2?',
        options: ['3', '4', '5', '6'],
        correct_answer: '4',
        difficulty: 'easy',
        explanation: 'Basic addition: 2 + 2 = 4'
      },
      {
        id: 2,
        subject: subject || 'Math',
        question: 'What is the square root of 16?',
        options: ['2', '4', '6', '8'],
        correct_answer: '4',
        difficulty: 'easy',
        explanation: '4 × 4 = 16, so √16 = 4'
      },
      {
        id: 3,
        subject: subject || 'Math',
        question: 'Solve for x: 3x = 12',
        options: ['2', '3', '4', '6'],
        correct_answer: '4',
        difficulty: 'easy',
        explanation: 'Divide both sides by 3: x = 12 ÷ 3 = 4'
      },
      {
        id: 4,
        subject: subject || 'Math',
        question: 'What is 8 ÷ 2?',
        options: ['2', '3', '4', '5'],
        correct_answer: '4',
        difficulty: 'easy',
        explanation: '8 divided by 2 equals 4'
      },
      {
        id: 5,
        subject: subject || 'Math',
        question: 'What is 5 × 6?',
        options: ['25', '30', '35', '40'],
        correct_answer: '30',
        difficulty: 'easy',
        explanation: '5 times 6 equals 30'
      }
    ];
    setQuizzes(sampleQuizzes);
    
    // Play sound when sample data loads
    playSound('click');
  };

  // Safe function to parse options
  const safeParseOptions = (optionsData) => {
    try {
      if (!optionsData) {
        console.warn('No options data provided');
        return ['Option A', 'Option B', 'Option C', 'Option D'];
      }

      if (Array.isArray(optionsData)) {
        return optionsData;
      }

      if (typeof optionsData === 'string') {
        const cleanedString = optionsData.trim();
        
        if (cleanedString.startsWith('[') && cleanedString.endsWith(']')) {
          const parsed = JSON.parse(cleanedString);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        }
        
        if (cleanedString.includes(',')) {
          return cleanedString.split(',').map(opt => opt.trim());
        }
        
        return [cleanedString];
      }

      return ['Option A', 'Option B', 'Option C', 'Option D'];
    } catch (error) {
      console.error('Error parsing options:', error, 'Raw data:', optionsData);
      return ['Option A', 'Option B', 'Option C', 'Option D'];
    }
  };

  const handleAnswerSelect = (answer) => {
    setSelectedAnswer(answer);
    // Play selection sound
    playSound('click');
  };

  const handleNext = async () => {
    if (!selectedAnswer) {
      Alert.alert('Please select an answer');
      return;
    }

    const currentQuizData = quizzes[currentQuizIndex];
    const isCorrect = selectedAnswer === currentQuizData.correct_answer;
    const points = isCorrect ? 1 : 0;

    // Play feedback sound based on answer
    if (isCorrect) {
      playSound('correct');
    } else {
      playSound('wrong');
    }

    setIsSubmitting(true);
    
    try {
      // Submit the quiz result
      const submitResponse = await api.post('/quiz/submit', {
        quizId: currentQuizData.id,
        score: points,
        timeSpent: timeSpent
      });
      console.log('Submit response:', submitResponse.data);

      // Update score
      const newScore = score + points;
      setScore(newScore);

      // Move to next question or finish
      if (currentQuizIndex < quizzes.length - 1) {
        // Play next question sound after a short delay
        setTimeout(() => {
          playSound('next');
        }, 800);
        
        setCurrentQuizIndex(prev => prev + 1);
        setSelectedAnswer('');
        setTimeSpent(0); // Reset timer for next question
        console.log('Moving to next question:', currentQuizIndex + 1);
      } else {
        // Play completion sound after a short delay
        setTimeout(() => {
          playSound('finish');
        }, 800);
        
        setFinalScore(newScore);
        setQuizCompleted(true);
        console.log('Quiz completed! Final score:', newScore);
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      const newScore = score + points;
      setScore(newScore);
      
      if (currentQuizIndex < quizzes.length - 1) {
        setCurrentQuizIndex(prev => prev + 1);
        setSelectedAnswer('');
        setTimeSpent(0);
      } else {
        setFinalScore(newScore);
        setQuizCompleted(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartAgain = () => {
    // Play restart sound
    playSound('click');
    
    setCurrentQuizIndex(0);
    setSelectedAnswer('');
    setScore(0);
    setTimeSpent(0);
    setQuizCompleted(false);
    setFinalScore(0);
    console.log('Quiz restarted');
  };

  const handleGoBack = () => {
    // Play back sound
    playSound('click');
    navigation.goBack();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Results Screen Component
  const ResultsScreen = () => {
    const percentage = quizzes.length > 0 ? (finalScore / quizzes.length) * 100 : 0;
    
    let resultMessage = '';
    let resultColor = '#4CAF50';
    let resultIcon = 'trophy';

    if (percentage >= 80) {
      resultMessage = 'Excellent! 🎉';
      resultIcon = 'trophy';
    } else if (percentage >= 60) {
      resultMessage = 'Good Job! 👍';
      resultIcon = 'star';
      resultColor = '#FF9800';
    } else if (percentage >= 40) {
      resultMessage = 'Not Bad! 👌';
      resultIcon = 'checkmark-circle';
      resultColor = '#2196F3';
    } else {
      resultMessage = 'Keep Practicing! 💪';
      resultIcon = 'school';
      resultColor = '#F44336';
    }

    return (
      <View style={styles.resultsContainer}>
        <View style={styles.resultsCard}>
          <View style={[styles.resultIconContainer, { backgroundColor: resultColor }]}>
            <Ionicons name={resultIcon} size={48} color="white" />
          </View>
          
          <Text style={styles.resultMessage}>{resultMessage}</Text>
          <Text style={styles.finalScore}>
            {finalScore} / {quizzes.length}
          </Text>
          <Text style={styles.percentage}>
            {percentage.toFixed(1)}%
          </Text>
          
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={20} color="#666" />
              <Text style={styles.statText}>Total Time</Text>
              <Text style={styles.statValue}>{formatTime(timeSpent)}</Text>
            </View>
            
            <View style={styles.statItem}>
              <Ionicons name="checkmark-circle-outline" size={20} color="#4CAF50" />
              <Text style={styles.statText}>Correct</Text>
              <Text style={styles.statValue}>{finalScore}</Text>
            </View>
            
            <View style={styles.statItem}>
              <Ionicons name="close-circle-outline" size={20} color="#F44336" />
              <Text style={styles.statText}>Incorrect</Text>
              <Text style={styles.statValue}>{quizzes.length - finalScore}</Text>
            </View>
          </View>

          <View style={styles.resultsButtonsContainer}>
            <TouchableOpacity
              style={[styles.resultsButton, styles.startAgainButton]}
              onPress={handleStartAgain}
            >
              <Ionicons name="refresh" size={20} color="white" />
              <Text style={styles.resultsButtonText}>Start Again</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.resultsButton, styles.goBackButton]}
              onPress={handleGoBack}
            >
              <Ionicons name="arrow-back" size={20} color="#4CAF50" />
              <Text style={[styles.resultsButtonText, { color: '#4CAF50' }]}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Loading {subject} quizzes...</Text>
      </View>
    );
  }

  if (quizzes.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="sad-outline" size={64} color="#666" />
        <Text style={styles.noQuizzesText}>No quizzes available</Text>
        <Text style={styles.noQuizzesSubtext}>
          for {subject}
        </Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={fetchQuizzes}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.retryButton, { backgroundColor: '#666', marginTop: 10 }]}
          onPress={loadSampleQuizzes}
        >
          <Text style={styles.retryButtonText}>Use Sample Quizzes</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show results screen if quiz is completed
  if (quizCompleted) {
    return <ResultsScreen />;
  }

  const quiz = quizzes[currentQuizIndex];
  const options = quiz.options || [];

  console.log('Current quiz index:', currentQuizIndex);
  console.log('Total quizzes:', quizzes.length);
  console.log('Current quiz:', quiz.question);
  console.log('Options available:', options.length);

  return (
    <ScrollView style={styles.container}>
      {/* Progress Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.progressText}>
            Question {currentQuizIndex + 1} of {quizzes.length}
          </Text>
          <Text style={styles.scoreText}>Score: {score}</Text>
        </View>
        <View style={styles.timerContainer}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.timeText}>{formatTime(timeSpent)}</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View 
          style={[
            styles.progressBar, 
            { width: `${((currentQuizIndex + 1) / quizzes.length) * 100}%` }
          ]} 
        />
      </View>

      {/* Question Card */}
      <View style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <Text style={styles.subject}>{quiz.subject || 'General'}</Text>
          <Text style={styles.difficulty}>
            {quiz.difficulty ? `${quiz.difficulty}` : ''}
          </Text>
        </View>
        <Text style={styles.question}>{quiz.question || 'No question available'}</Text>
      </View>

      {/* Options */}
      <View style={styles.optionsContainer}>
        {options.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.optionButton,
              selectedAnswer === option && styles.optionSelected
            ]}
            onPress={() => handleAnswerSelect(option)}
            disabled={isSubmitting}
          >
            <View style={styles.optionContent}>
              <View style={styles.optionIndicator}>
                <Text style={styles.optionLetter}>
                  {String.fromCharCode(65 + index)}
                </Text>
              </View>
              <Text style={[
                styles.optionText,
                selectedAnswer === option && styles.optionTextSelected
              ]}>
                {option}
              </Text>
            </View>
            {selectedAnswer === option && (
              <Ionicons 
                name="checkmark-circle" 
                size={20} 
                color="#4CAF50" 
              />
            )}
          </TouchableOpacity>
        ))}
        
        {options.length === 0 && (
          <View style={styles.noOptionsContainer}>
            <Ionicons name="warning-outline" size={24} color="#FF9800" />
            <Text style={styles.noOptionsText}>No options available for this question</Text>
          </View>
        )}
      </View>

      {/* Next Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.nextButton,
            (!selectedAnswer || isSubmitting) && styles.nextButtonDisabled
          ]}
          onPress={handleNext}
          disabled={!selectedAnswer || isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.nextButtonText}>
              {currentQuizIndex === quizzes.length - 1 ? 'Finish Quiz' : 'Next Question'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  noQuizzesText: {
    marginTop: 16,
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    fontWeight: '600',
  },
  noQuizzesSubtext: {
    marginTop: 4,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: 'white',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  progressText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  scoreText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  timeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
    fontWeight: '500',
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: '#E2E8F0',
    width: '100%',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  questionCard: {
    backgroundColor: 'white',
    padding: 20,
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subject: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  difficulty: {
    fontSize: 12,
    color: '#999',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  question: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 24,
  },
  optionsContainer: {
    padding: 16,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  optionSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#F0F9F0',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optionLetter: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    lineHeight: 20,
  },
  optionTextSelected: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  noOptionsContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  noOptionsText: {
    marginTop: 8,
    fontSize: 14,
    color: '#E65100',
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  nextButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  nextButtonDisabled: {
    backgroundColor: '#A5D6A7',
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Results Screen Styles
  resultsContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    justifyContent: 'center',
  },
  resultsCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  resultIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  resultMessage: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  finalScore: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  percentage: {
    fontSize: 18,
    color: '#666',
    marginBottom: 30,
  },
  statsContainer: {
    width: '100%',
    marginBottom: 30,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statText: {
    fontSize: 16,
    color: '#666',
    flex: 1,
    marginLeft: 10,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  resultsButtonsContainer: {
    width: '100%',
    gap: 12,
  },
  resultsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  startAgainButton: {
    backgroundColor: '#4CAF50',
  },
  goBackButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  resultsButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default QuizScreen;