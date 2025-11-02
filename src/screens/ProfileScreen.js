import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { Ionicons } from '@expo/vector-icons';

const ProfileScreen = ({ navigation }) => {
  const { user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const [notifications, setNotifications] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(false);

//   const handleLogout = () => {
//     Alert.alert(
//       'Logout',
//       'Are you sure you want to logout?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { 
//           text: 'Logout', 
//           style: 'destructive',
//           onPress: () => {
//             dispatch(logout());
//           }
//         }
//       ]
//     );
//   };

const handleLogout = async () => {
    const result = await dispatch(logout());
    
    if (result.error) {
      // Error is handled in Redux state
      console.log('Logout failed:', result.error);
    }
  };

  const menuItems = [
    {
      title: 'Subscription',
      icon: 'card',
      subtitle: user?.subscription_status === 'premium' ? 'Premium Member' : 'Free Plan',
      onPress: () => navigation.navigate('Subscription'),
      color: '#4CAF50'
    },
    {
      title: 'Study Statistics',
      icon: 'stats-chart',
      subtitle: 'View your progress',
      onPress: () => console.log('Study Stats'),
      color: '#2196F3'
    },
    {
      title: 'Achievements',
      icon: 'trophy',
      subtitle: 'Your badges and rewards',
      onPress: () => console.log('Achievements'),
      color: '#FF9800'
    },
    {
      title: 'Saved Questions',
      icon: 'bookmark',
      subtitle: 'Access your saved content',
      onPress: () => console.log('Saved Questions'),
      color: '#9C27B0'
    },
    {
      title: 'Settings',
      icon: 'settings',
      subtitle: 'App preferences',
      onPress: () => console.log('Settings'),
      color: '#607D8B'
    },
    {
      title: 'Help & Support',
      icon: 'help-circle',
      subtitle: 'Get help and feedback',
      onPress: () => console.log('Help'),
      color: '#795548'
    },
  ];

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
          </View>
        </View>
        
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
        
        <View style={styles.profileStats}>
          <View style={styles.profileStat}>
            <Text style={styles.statNumber}>{user?.coins || 0}</Text>
            <Text style={styles.statLabel}>Coins</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.statNumber}>{user?.streak || 0}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.profileStat}>
            <Text style={styles.statNumber}>85%</Text>
            <Text style={styles.statLabel}>Accuracy</Text>
          </View>
        </View>
      </View>

      {/* Subscription Status */}
      <View style={styles.subscriptionCard}>
        <View style={styles.subscriptionHeader}>
          <Ionicons 
            name={user?.subscription_status === 'premium' ? "star" : "star-outline"} 
            size={24} 
            color={user?.subscription_status === 'premium' ? "#FFD700" : "#718096"} 
          />
          <View style={styles.subscriptionInfo}>
            <Text style={styles.subscriptionTitle}>
              {user?.subscription_status === 'premium' ? 'Premium Plan' : 'Free Plan'}
            </Text>
            <Text style={styles.subscriptionDescription}>
              {user?.subscription_status === 'premium' 
                ? 'Full access to all features' 
                : 'Upgrade for unlimited access'
              }
            </Text>
          </View>
        </View>
        <TouchableOpacity 
          style={[
            styles.upgradeButton,
            user?.subscription_status === 'premium' && styles.manageButton
          ]}
        >
          <Text style={styles.upgradeButtonText}>
            {user?.subscription_status === 'premium' ? 'Manage' : 'Upgrade Now'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Quick Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.settingsCard}>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications" size={20} color="#4CAF50" />
              <Text style={styles.settingText}>Push Notifications</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#E2E8F0', true: '#C6F6D5' }}
              thumbColor={notifications ? '#4CAF50' : '#A0AEC0'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="moon" size={20} color="#4A5568" />
              <Text style={styles.settingText}>Dark Mode</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#E2E8F0', true: '#C6F6D5' }}
              thumbColor={darkMode ? '#4CAF50' : '#A0AEC0'}
            />
          </View>
        </View>
      </View>

      {/* Menu Items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
                  <Ionicons name={item.icon} size={20} color="white" />
                </View>
                <View>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CBD5E0" />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out" size={20} color="#E53E3E" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.version}>EduNexa v1.0.0</Text>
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
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 10,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#718096',
    marginBottom: 20,
  },
  profileStats: {
    flexDirection: 'row',
    backgroundColor: '#F7FAFC',
    borderRadius: 16,
    padding: 16,
  },
  profileStat: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3748',
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
  },
  subscriptionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 20,
    marginTop: -10,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subscriptionInfo: {
    marginLeft: 12,
  },
  subscriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D3748',
  },
  subscriptionDescription: {
    fontSize: 14,
    color: '#718096',
    marginTop: 2,
  },
  upgradeButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  manageButton: {
    backgroundColor: '#E2E8F0',
  },
  upgradeButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 12,
  },
  settingsCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#2D3748',
  },
  menuCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F7FAFC',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
  },
  menuSubtitle: {
    fontSize: 14,
    color: '#718096',
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FED7D7',
  },
  logoutText: {
    marginLeft: 8,
    color: '#E53E3E',
    fontWeight: '600',
    fontSize: 16,
  },
  footer: {
    alignItems: 'center',
    padding: 20,
  },
  version: {
    fontSize: 14,
    color: '#A0AEC0',
  },
});

export default ProfileScreen;

// import React from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   Alert,
//   Switch
// } from 'react-native';
// import { useSelector, useDispatch } from 'react-redux';
// import { logout } from '../store/slices/authSlice';
// import { Ionicons } from '@expo/vector-icons';

// const ProfileScreen = ({ navigation }) => {
//   const { user } = useSelector(state => state.auth);
//   const dispatch = useDispatch();
//   const [notifications, setNotifications] = React.useState(true);
//   const [darkMode, setDarkMode] = React.useState(false);

//   const handleLogout = () => {
//     Alert.alert(
//       'Logout',
//       'Are you sure you want to logout?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         { 
//           text: 'Logout', 
//           style: 'destructive',
//           onPress: () => {
//             console.log('Dispatching logout action');
//             dispatch(logout());
//           }
//         }
//       ]
//     );
//   };

//   // Rest of your component remains the same...
//   const menuItems = [
//     {
//       title: 'Subscription',
//       icon: 'card',
//       subtitle: user?.subscription_status === 'premium' ? 'Premium Member' : 'Free Plan',
//       onPress: () => navigation.navigate('Subscription'),
//       color: '#4CAF50'
//     },
//     {
//       title: 'Study Statistics',
//       icon: 'stats-chart',
//       subtitle: 'View your progress',
//       onPress: () => console.log('Study Stats'),
//       color: '#2196F3'
//     },
//     {
//       title: 'Achievements',
//       icon: 'trophy',
//       subtitle: 'Your badges and rewards',
//       onPress: () => console.log('Achievements'),
//       color: '#FF9800'
//     },
//     {
//       title: 'Saved Questions',
//       icon: 'bookmark',
//       subtitle: 'Access your saved content',
//       onPress: () => console.log('Saved Questions'),
//       color: '#9C27B0'
//     },
//     {
//       title: 'Settings',
//       icon: 'settings',
//       subtitle: 'App preferences',
//       onPress: () => console.log('Settings'),
//       color: '#607D8B'
//     },
//     {
//       title: 'Help & Support',
//       icon: 'help-circle',
//       subtitle: 'Get help and feedback',
//       onPress: () => console.log('Help'),
//       color: '#795548'
//     },
//   ];

//   return (
//     <ScrollView style={styles.container}>
//       {/* Profile Header */}
//       <View style={styles.header}>
//         <View style={styles.avatarContainer}>
//           <View style={styles.avatar}>
//             <Text style={styles.avatarText}>
//               {user?.name?.charAt(0)?.toUpperCase() || 'U'}
//             </Text>
//           </View>
//           <View style={styles.verifiedBadge}>
//             <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
//           </View>
//         </View>
        
//         <Text style={styles.userName}>{user?.name || 'User'}</Text>
//         <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
        
//         <View style={styles.profileStats}>
//           <View style={styles.profileStat}>
//             <Text style={styles.statNumber}>{user?.coins || 0}</Text>
//             <Text style={styles.statLabel}>Coins</Text>
//           </View>
//           <View style={styles.statDivider} />
//           <View style={styles.profileStat}>
//             <Text style={styles.statNumber}>{user?.streak || 0}</Text>
//             <Text style={styles.statLabel}>Day Streak</Text>
//           </View>
//           <View style={styles.statDivider} />
//           <View style={styles.profileStat}>
//             <Text style={styles.statNumber}>85%</Text>
//             <Text style={styles.statLabel}>Accuracy</Text>
//           </View>
//         </View>
//       </View>

//       {/* Rest of your JSX remains exactly the same */}
//       {/* ... */}

//       {/* Logout Button */}
//       <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
//         <Ionicons name="log-out" size={20} color="#E53E3E" />
//         <Text style={styles.logoutText}>Logout</Text>
//       </TouchableOpacity>

//       <View style={styles.footer}>
//         <Text style={styles.version}>EduNexa v1.0.0</Text>
//       </View>
//     </ScrollView>
//   );
// };

// // Your styles remain exactly the same...
// const styles = StyleSheet.create({
//   // ... keep all your existing styles
//   container: {
//     flex: 1,
//     backgroundColor: '#f8f9fa',
//   },
//   header: {
//     alignItems: 'center',
//     padding: 20,
//     paddingTop: 60,
//     backgroundColor: 'white',
//     borderBottomLeftRadius: 20,
//     borderBottomRightRadius: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 3,
//   },
//   avatarContainer: {
//     position: 'relative',
//     marginBottom: 16,
//   },
//   avatar: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: '#4CAF50',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   avatarText: {
//     fontSize: 32,
//     fontWeight: 'bold',
//     color: 'white',
//   },
//   verifiedBadge: {
//     position: 'absolute',
//     bottom: 0,
//     right: 0,
//     backgroundColor: 'white',
//     borderRadius: 10,
//   },
//   userName: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     color: '#2D3748',
//     marginBottom: 4,
//   },
//   userEmail: {
//     fontSize: 16,
//     color: '#718096',
//     marginBottom: 20,
//   },
//   profileStats: {
//     flexDirection: 'row',
//     backgroundColor: '#F7FAFC',
//     borderRadius: 16,
//     padding: 16,
//   },
//   profileStat: {
//     alignItems: 'center',
//     flex: 1,
//   },
//   statNumber: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#2D3748',
//   },
//   statLabel: {
//     fontSize: 12,
//     color: '#718096',
//     marginTop: 4,
//   },
//   statDivider: {
//     width: 1,
//     backgroundColor: '#E2E8F0',
//   },
//   subscriptionCard: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     backgroundColor: 'white',
//     margin: 20,
//     marginTop: -10,
//     padding: 20,
//     borderRadius: 16,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//     elevation: 3,
//   },
//   subscriptionHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     flex: 1,
//   },
//   subscriptionInfo: {
//     marginLeft: 12,
//   },
//   subscriptionTitle: {
//     fontSize: 16,
//     fontWeight: 'bold',
//     color: '#2D3748',
//   },
//   subscriptionDescription: {
//     fontSize: 14,
//     color: '#718096',
//     marginTop: 2,
//   },
//   upgradeButton: {
//     backgroundColor: '#4CAF50',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 20,
//   },
//   manageButton: {
//     backgroundColor: '#E2E8F0',
//   },
//   upgradeButtonText: {
//     color: 'white',
//     fontWeight: '600',
//     fontSize: 14,
//   },
//   section: {
//     padding: 20,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#2D3748',
//     marginBottom: 12,
//   },
//   settingsCard: {
//     backgroundColor: 'white',
//     borderRadius: 16,
//     padding: 16,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 6,
//     elevation: 3,
//   },
//   settingItem: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingVertical: 12,
//   },
//   settingInfo: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   settingText: {
//     marginLeft: 12,
//     fontSize: 16,
//     color: '#2D3748',
//   },
//   menuCard: {
//     backgroundColor: 'white',
//     borderRadius: 16,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 6,
//     elevation: 3,
//   },
//   menuItem: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#F7FAFC',
//   },
//   menuItemLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     flex: 1,
//   },
//   menuIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//   },
//   menuTitle: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#2D3748',
//   },
//   menuSubtitle: {
//     fontSize: 14,
//     color: '#718096',
//     marginTop: 2,
//   },
//   logoutButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: 'white',
//     margin: 20,
//     padding: 16,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: '#FED7D7',
//   },
//   logoutText: {
//     marginLeft: 8,
//     color: '#E53E3E',
//     fontWeight: '600',
//     fontSize: 16,
//   },
//   footer: {
//     alignItems: 'center',
//     padding: 20,
//   },
//   version: {
//     fontSize: 14,
//     color: '#A0AEC0',
//   },
// });

// export default ProfileScreen;