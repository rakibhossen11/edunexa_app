import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';

const AITutorScreen = () => {
  const [question, setQuestion] = useState('');
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user, token } = useSelector(state => state.auth);
  const scrollViewRef = useRef();
  // Add this state for coming soon mode
  const [isComingSoon] = useState(true); // Set to false when feature is ready

  const handleAskQuestion = async () => {
    if (isComingSoon) {
      Alert.alert(
        'Coming Soon! 🚀',
        'Our AI Tutor feature is currently under development and will be available soon with amazing capabilities!',
        [{ text: 'Got it!', style: 'default' }]
      );
      return;
    }
    if (!question.trim()) {
      Alert.alert('Error', 'Please enter a question');
      return;
    }

    if (user.subscription_status !== 'premium') {
      Alert.alert(
        'Premium Feature',
        'AI Tutor is available for premium users only. Upgrade to access this feature.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => console.log('Navigate to subscription') }
        ]
      );
      return;
    }

    setLoading(true);
    
    const userMessage = { 
      type: 'user', 
      content: question,
      timestamp: new Date().toISOString()
    };
    setConversation(prev => [...prev, userMessage]);
    setQuestion('');

    try {
      const response = await axios.post(
        'http://localhost:5000/api/ai/tutor',
        { question },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const aiMessage = { 
        type: 'ai', 
        content: response.data.answer,
        timestamp: response.data.timestamp
      };
      
      setConversation(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('AI Tutor error:', error);
      
      const errorMessage = { 
        type: 'ai', 
        content: 'Sorry, I encountered an error. Please try again later.',
        timestamp: new Date().toISOString(),
        isError: true
      };
      setConversation(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearConversation = () => {
    Alert.alert(
      'Clear Chat',
      'Are you sure you want to clear the conversation?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => setConversation([])
        }
      ]
    );
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>AI Tutor</Text>
          <Text style={styles.headerSubtitle}>Get instant explanations</Text>
        </View>
        {conversation.length > 0 && (
          <TouchableOpacity onPress={clearConversation}>
            <Ionicons name="trash-outline" size={24} color="#718096" />
          </TouchableOpacity>
        )}
      </View>

      // Add this after the header
{isComingSoon && (
  <View style={styles.overlay}>
    <View style={styles.overlayContent}>
      <Ionicons name="construct" size={64} color="#4CAF50" />
      <Text style={styles.overlayTitle}>Under Construction</Text>
      <Text style={styles.overlaySubtitle}>
        AI Tutor is coming soon! We're working hard to bring you an amazing learning experience.
      </Text>
      <View style={styles.constructionAnimation}>
        <Ionicons name="hammer" size={24} color="#FF6B35" />
        <Ionicons name="build" size={24} color="#FF6B35" />
        <Ionicons name="code-slash" size={24} color="#FF6B35" />
      </View>
    </View>
  </View>
)}

      {/* Conversation */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.conversationContainer}
        onContentSizeChange={() => 
          scrollViewRef.current?.scrollToEnd({ animated: true })
        }
      >
        {conversation.length === 0 ? (
          <View style={styles.welcomeContainer}>
            <Ionicons name="school" size={64} color="#4CAF50" />
            <Text style={styles.welcomeTitle}>Hello! I'm your AI Tutor</Text>
            <Text style={styles.welcomeText}>
              Ask me any question about your subjects. I can explain concepts in both Bangla and English.
            </Text>
            <View style={styles.exampleQuestions}>
              <Text style={styles.exampleTitle}>Try asking:</Text>
              <TouchableOpacity 
                style={styles.exampleButton}
                onPress={() => setQuestion('Explain photosynthesis in simple terms')}
              >
                <Text style={styles.exampleText}>"Explain photosynthesis in simple terms"</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.exampleButton}
                onPress={() => setQuestion('What is the quadratic formula?')}
              >
                <Text style={styles.exampleText}>"What is the quadratic formula?"</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          conversation.map((message, index) => (
            <View
              key={index}
              style={[
                styles.messageContainer,
                message.type === 'user' ? styles.userMessageContainer : styles.aiMessageContainer
              ]}
            >
              <View style={styles.messageHeader}>
                <View style={styles.avatar}>
                  <Ionicons 
                    name={message.type === 'user' ? "person" : "sparkles"} 
                    size={16} 
                    color="white" 
                  />
                </View>
                <Text style={styles.senderName}>
                  {message.type === 'user' ? 'You' : 'AI Tutor'}
                </Text>
                <Text style={styles.timestamp}>
                  {formatTime(message.timestamp)}
                </Text>
              </View>
              
              <View style={[
                styles.messageBubble,
                message.type === 'user' ? styles.userMessage : styles.aiMessage,
                message.isError && styles.errorMessage
              ]}>
                <Text style={[
                  styles.messageText,
                  message.type === 'user' && styles.userMessageText,
                  message.isError && styles.errorMessageText
                ]}>
                  {message.content}
                </Text>
              </View>
            </View>
          ))
        )}
        
        {loading && (
          <View style={[styles.messageContainer, styles.aiMessageContainer]}>
            <View style={styles.messageHeader}>
              <View style={styles.avatar}>
                <Ionicons name="sparkles" size={16} color="white" />
              </View>
              <Text style={styles.senderName}>AI Tutor</Text>
            </View>
            <View style={[styles.messageBubble, styles.aiMessage]}>
              <View style={styles.typingIndicator}>
                <View style={styles.typingDot} />
                <View style={styles.typingDot} />
                <View style={styles.typingDot} />
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={question}
          onChangeText={setQuestion}
          placeholder="Ask any question..."
          multiline
          maxLength={500}
          editable={!loading}
        />
        <TouchableOpacity
          style={[
            styles.sendButton,
            (!question.trim() || loading) && styles.disabledButton
          ]}
          onPress={handleAskQuestion}
          disabled={!question.trim() || loading}
        >
          <Ionicons 
            name="send" 
            size={20} 
            color={!question.trim() || loading ? "#A0AEC0" : "white"} 
          />
        </TouchableOpacity>
      </View>

      {/* Premium Badge for free users */}
      {user.subscription_status === 'free' && (
        <View style={styles.premiumBadge}>
          <Ionicons name="star" size={16} color="#FFD700" />
          <Text style={styles.premiumText}>Upgrade to Premium for AI Tutor</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: 'white',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3748',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#718096',
    marginTop: 4,
  },
  conversationContainer: {
    flex: 1,
    padding: 16,
  },
  welcomeContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3748',
    marginTop: 20,
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 16,
    color: '#718096',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
  exampleQuestions: {
    width: '100%',
  },
  exampleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 12,
  },
  exampleButton: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  exampleText: {
    color: '#4A5568',
    fontStyle: 'italic',
  },
  messageContainer: {
    marginBottom: 20,
  },
  userMessageContainer: {
    alignItems: 'flex-end',
  },
  aiMessageContainer: {
    alignItems: 'flex-start',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  senderName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginRight: 8,
  },
  timestamp: {
    fontSize: 12,
    color: '#A0AEC0',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 16,
    borderRadius: 18,
  },
  userMessage: {
    backgroundColor: '#4CAF50',
    borderBottomRightRadius: 4,
  },
  aiMessage: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  errorMessage: {
    backgroundColor: '#FED7D7',
    borderColor: '#FC8181',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: 'white',
  },
  errorMessageText: {
    color: '#C53030',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#A0AEC0',
    marginHorizontal: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    alignItems: 'flex-end',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 12,
    maxHeight: 100,
    fontSize: 16,
    marginRight: 12,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#E2E8F0',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF9C4',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#FEF3C7',
  },
  premiumText: {
    marginLeft: 8,
    color: '#D97706',
    fontWeight: '500',
    fontSize: 14,
  },
  overlay: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  zIndex: 1000,
  justifyContent: 'center',
  alignItems: 'center',
  padding: 20,
},
overlayContent: {
  alignItems: 'center',
  backgroundColor: 'white',
  padding: 30,
  borderRadius: 20,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.2,
  shadowRadius: 8,
  elevation: 5,
},
overlayTitle: {
  fontSize: 24,
  fontWeight: 'bold',
  color: '#2D3748',
  marginTop: 16,
  marginBottom: 8,
},
overlaySubtitle: {
  fontSize: 16,
  color: '#718096',
  textAlign: 'center',
  lineHeight: 24,
  marginBottom: 20,
},
constructionAnimation: {
  flexDirection: 'row',
  justifyContent: 'space-around',
  width: '100%',
  marginTop: 10,
},
});

export default AITutorScreen;