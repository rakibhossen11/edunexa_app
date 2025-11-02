import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';

const DashboardScreen = ({ navigation }) => {
  const { user, token } = useSelector(state => state.auth);
  console.log('user dashboard',user,useSelector(state => state.auth));
  const [leaderboard, setLeaderboard] = useState([]);
  console.log(leaderboard);
  const [progress, setProgress] = useState({ daily: 3, total: 5 });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const leaderboardRes = await axios.get(
        'http://localhost:5000/api/quiz/leaderboard/top',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLeaderboard(leaderboardRes.data);
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const progressPercentage = (progress.daily / progress.total) * 100;

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header Section */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}!</Text>
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userExam}>Preparing for: {user?.exam_type}</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0).toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="trophy" size={24} color="#FFD700" />
          <Text style={styles.statNumber}>{user?.coins || 0}</Text>
          <Text style={styles.statLabel}>Coins</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="flame" size={24} color="#FF6B6B" />
          <Text style={styles.statNumber}>{user?.streak || 0}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="school" size={24} color="#4CAF50" />
          <Text style={styles.statNumber}>12</Text>
          <Text style={styles.statLabel}>Quizzes</Text>
        </View>
      </View>

      {/* Daily Progress */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Goals</Text>
          <Text style={styles.progressText}>
            {progress.daily}/{progress.total} completed
          </Text>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[styles.progressFill, { width: `${progressPercentage}%` }]} 
            />
          </View>
          <View style={styles.goalsList}>
            <View style={styles.goalItem}>
              <Ionicons 
                name={progress.daily >= 1 ? "checkmark-circle" : "ellipse-outline"} 
                size={20} 
                color={progress.daily >= 1 ? "#4CAF50" : "#999"} 
              />
              <Text style={styles.goalText}>Complete 1 quiz</Text>
            </View>
            <View style={styles.goalItem}>
              <Ionicons 
                name={progress.daily >= 3 ? "checkmark-circle" : "ellipse-outline"} 
                size={20} 
                color={progress.daily >= 3 ? "#4CAF50" : "#999"} 
              />
              <Text style={styles.goalText}>Score 80% or higher</Text>
            </View>
            <View style={styles.goalItem}>
              <Ionicons 
                name={progress.daily >= 5 ? "checkmark-circle" : "ellipse-outline"} 
                size={20} 
                color={progress.daily >= 5 ? "#4CAF50" : "#999"} 
              />
              <Text style={styles.goalText}>Use AI Tutor</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('Quiz')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#4CAF50' }]}>
              <Ionicons name="help-circle" size={24} color="white" />
            </View>
            <Text style={styles.actionTitle}>Take Quiz</Text>
            <Text style={styles.actionSubtitle}>Test your knowledge</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionCard}
            onPress={() => navigation.navigate('AI Tutor')}
          >
            <View style={[styles.actionIcon, { backgroundColor: '#2196F3' }]}>
              <Ionicons name="chatbubble-ellipses" size={24} color="white" />
            </View>
            <Text style={styles.actionTitle}>AI Tutor</Text>
            <Text style={styles.actionSubtitle}>Get help instantly</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={[styles.actionIcon, { backgroundColor: '#FF9800' }]}>
              <Ionicons name="time" size={24} color="white" />
            </View>
            <Text style={styles.actionTitle}>Mock Test</Text>
            <Text style={styles.actionSubtitle}>Timed practice</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={[styles.actionIcon, { backgroundColor: '#9C27B0' }]}>
              <Ionicons name="analytics" size={24} color="white" />
            </View>
            <Text style={styles.actionTitle}>Progress</Text>
            <Text style={styles.actionSubtitle}>View analytics</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Leaderboard */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top Performers</Text>
          <TouchableOpacity>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator size="small" color="#4CAF50" />
        ) : (
          <View style={styles.leaderboard}>
            {/* {leaderboard.slice(0, 5).map((player, index) => (
              <View key={player.id} style={styles.leaderboardItem}>
                <View style={styles.rankContainer}>
                  <View style={[
                    styles.rankBadge,
                    index === 0 && styles.rankFirst,
                    index === 1 && styles.rankSecond,
                    index === 2 && styles.rankThird
                  ]}>
                    <Text style={styles.rankText}>#{index + 1}</Text>
                  </View>
                  <Text style={styles.playerName}>{player.name}</Text>
                </View>
                <Text style={styles.playerCoins}>{player.coins} 🪙</Text>
              </View>
            ))} */}
          </View>
        )}
      </View>

      {/* AI Recommendations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>AI Recommendations</Text>
        <View style={styles.recommendationCard}>
          <Ionicons name="bulb" size={24} color="#FFD700" />
          <View style={styles.recommendationContent}>
            <Text style={styles.recommendationTitle}>Focus Area</Text>
            <Text style={styles.recommendationText}>
              Based on your performance, we recommend practicing more Math problems.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: 'white',
    opacity: 0.8,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 4,
  },
  userExam: {
    fontSize: 14,
    color: 'white',
    opacity: 0.8,
    marginTop: 2,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    marginTop: -30,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    padding: 20,
    backgroundColor: 'white',
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '500',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  goalsList: {
    marginTop: 15,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  goalText: {
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 2,
  },
  leaderboard: {
    marginTop: 10,
  },
  leaderboardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rankContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankBadge: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 10,
  },
  rankFirst: {
    backgroundColor: '#FFD700',
  },
  rankSecond: {
    backgroundColor: '#C0C0C0',
  },
  rankThird: {
    backgroundColor: '#CD7F32',
  },
  rankText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  playerName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  playerCoins: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  recommendationCard: {
    flexDirection: 'row',
    backgroundColor: '#fff8e1',
    padding: 15,
    borderRadius: 12,
    alignItems: 'flex-start',
  },
  recommendationContent: {
    flex: 1,
    marginLeft: 10,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  recommendationText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default DashboardScreen;