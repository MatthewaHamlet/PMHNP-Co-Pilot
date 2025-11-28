import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Modal, TextInput as RNTextInput, Alert, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { Search, UserCheck, Shield, X, Mail, Calendar, Award, TrendingUp, Edit } from 'lucide-react-native';
import { colors, spacing, radius } from '@/constants/colors';
import Card from '@/components/Card';
import Button from '@/components/Button';
import AdminHeader from '@/components/AdminHeader';
import { supabase } from '@/lib/supabase';

type UserProfile = {
  id: string;
  email?: string;
  role: string;
  full_name?: string;
  created_at?: string;
  last_sign_in_at?: string;
  stats?: {
    total_questions: number;
    correct_answers: number;
    accuracy: number;
  };
};

export default function UsersManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRole, setEditingRole] = useState(false);
  const [newRole, setNewRole] = useState('user');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, role, full_name, created_at')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();

      if (authError) {
        console.error('Auth error:', authError);
      }

      const usersWithStats = await Promise.all(
        (profiles || []).map(async (profile) => {
          const authUser = authUsers?.users.find(u => u.id === profile.id);

          const { data: responses } = await supabase
            .from('user_question_responses')
            .select('is_correct')
            .eq('user_id', profile.id);

          const totalQuestions = responses?.length || 0;
          const correctAnswers = responses?.filter(r => r.is_correct).length || 0;
          const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

          return {
            id: profile.id,
            email: authUser?.email,
            role: profile.role,
            full_name: profile.full_name,
            created_at: profile.created_at,
            last_sign_in_at: authUser?.last_sign_in_at,
            stats: {
              total_questions: totalQuestions,
              correct_answers: correctAnswers,
              accuracy,
            },
          };
        })
      );

      setUsers(usersWithStats);
    } catch (error) {
      console.error('Error loading users:', error);
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async () => {
    if (!selectedUser) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', selectedUser.id);

      if (error) throw error;

      Alert.alert('Success', `User role updated to ${newRole}`);
      setEditingRole(false);
      setSelectedUser({ ...selectedUser, role: newRole });
      loadUsers();
    } catch (error) {
      console.error('Error updating role:', error);
      Alert.alert('Error', 'Failed to update user role');
    }
  };

  const handleViewDetails = async (user: UserProfile) => {
    setSelectedUser(user);
    setNewRole(user.role);
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const adminCount = users.filter(u => u.role === 'admin').length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView>
        <View style={styles.container}>
          <AdminHeader />

          <View style={styles.header}>
            <Text style={styles.title}>User Management</Text>
            <Text style={styles.subtitle}>
              {users.length} user{users.length !== 1 ? 's' : ''} registered
            </Text>
          </View>

          <View style={styles.toolbar}>
            <View style={styles.searchContainer}>
              <Search size={20} color={colors.text.tertiary} />
              <RNTextInput
                style={styles.searchInput}
                placeholder="Search users..."
                placeholderTextColor={colors.text.tertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading users...</Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <UserCheck size={24} color={colors.success} />
                <Text style={styles.statValue}>{users.length}</Text>
                <Text style={styles.statLabel}>Total Users</Text>
              </Card>
              <Card style={styles.statCard}>
                <Shield size={24} color={colors.primary} />
                <Text style={styles.statValue}>{adminCount}</Text>
                <Text style={styles.statLabel}>Admins</Text>
              </Card>
              <Card style={styles.statCard}>
                <TrendingUp size={24} color={colors.accent} />
                <Text style={styles.statValue}>
                  {users.filter(u => u.role === 'user').length}
                </Text>
                <Text style={styles.statLabel}>Students</Text>
              </Card>
            </View>

            {filteredUsers.length === 0 ? (
              <Card style={styles.emptyState}>
                <Text style={styles.emptyTitle}>
                  {searchQuery ? 'No users found' : 'No Users Yet'}
                </Text>
                <Text style={styles.emptyText}>
                  {searchQuery
                    ? 'Try adjusting your search query'
                    : 'Users will appear here once they sign up'}
                </Text>
              </Card>
            ) : (
              filteredUsers.map((user) => (
                <UserCard key={user.id} user={user} onViewDetails={() => handleViewDetails(user)} />
              ))
            )}
          </ScrollView>
        )}

        <Modal
          visible={!!selectedUser}
          animationType="slide"
          transparent={true}
          onRequestClose={() => {
            setSelectedUser(null);
            setEditingRole(false);
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>User Details</Text>
                <TouchableOpacity onPress={() => {
                  setSelectedUser(null);
                  setEditingRole(false);
                }}>
                  <X size={24} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.detailScroll}>
                {selectedUser && (
                  <>
                    <View style={styles.detailSection}>
                      <View style={styles.detailIcon}>
                        <Mail size={20} color={colors.primary} />
                      </View>
                      <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Email</Text>
                        <Text style={styles.detailValue}>{selectedUser.email || 'N/A'}</Text>
                      </View>
                    </View>

                    <View style={styles.detailSection}>
                      <View style={styles.detailIcon}>
                        <Shield size={20} color={colors.primary} />
                      </View>
                      <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Name</Text>
                        <Text style={styles.detailValue}>{selectedUser.full_name || 'Not set'}</Text>
                      </View>
                    </View>

                    <View style={styles.detailSection}>
                      <View style={styles.detailIcon}>
                        <Award size={20} color={colors.primary} />
                      </View>
                      <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Role</Text>
                        {editingRole ? (
                          <View style={styles.roleEditContainer}>
                            <View style={styles.roleButtons}>
                              <TouchableOpacity
                                style={[
                                  styles.roleButton,
                                  newRole === 'user' && styles.roleButtonActive,
                                ]}
                                onPress={() => setNewRole('user')}
                              >
                                <Text style={[
                                  styles.roleButtonText,
                                  newRole === 'user' && styles.roleButtonTextActive,
                                ]}>
                                  User
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={[
                                  styles.roleButton,
                                  newRole === 'admin' && styles.roleButtonActive,
                                ]}
                                onPress={() => setNewRole('admin')}
                              >
                                <Text style={[
                                  styles.roleButtonText,
                                  newRole === 'admin' && styles.roleButtonTextActive,
                                ]}>
                                  Admin
                                </Text>
                              </TouchableOpacity>
                            </View>
                            <View style={styles.roleEditActions}>
                              <Button
                                label="Cancel"
                                onPress={() => {
                                  setEditingRole(false);
                                  setNewRole(selectedUser.role);
                                }}
                                variant="outline"
                                size="sm"
                              />
                              <Button
                                label="Save"
                                onPress={handleUpdateRole}
                                size="sm"
                              />
                            </View>
                          </View>
                        ) : (
                          <View style={styles.roleDisplay}>
                            <Text style={styles.detailValue}>
                              {selectedUser.role.charAt(0).toUpperCase() + selectedUser.role.slice(1)}
                            </Text>
                            <TouchableOpacity onPress={() => setEditingRole(true)}>
                              <Edit size={16} color={colors.primary} />
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    </View>

                    <View style={styles.detailSection}>
                      <View style={styles.detailIcon}>
                        <Calendar size={20} color={colors.primary} />
                      </View>
                      <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Joined</Text>
                        <Text style={styles.detailValue}>
                          {selectedUser.created_at
                            ? new Date(selectedUser.created_at).toLocaleDateString()
                            : 'N/A'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.detailSection}>
                      <View style={styles.detailIcon}>
                        <Calendar size={20} color={colors.primary} />
                      </View>
                      <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Last Active</Text>
                        <Text style={styles.detailValue}>
                          {selectedUser.last_sign_in_at
                            ? new Date(selectedUser.last_sign_in_at).toLocaleDateString()
                            : 'Never'}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.sectionHeader}>Performance Stats</Text>
                    <View style={styles.statsGrid}>
                      <View style={styles.statBox}>
                        <Text style={styles.statBoxValue}>
                          {selectedUser.stats?.total_questions || 0}
                        </Text>
                        <Text style={styles.statBoxLabel}>Questions Answered</Text>
                      </View>
                      <View style={styles.statBox}>
                        <Text style={styles.statBoxValue}>
                          {selectedUser.stats?.correct_answers || 0}
                        </Text>
                        <Text style={styles.statBoxLabel}>Correct</Text>
                      </View>
                      <View style={styles.statBox}>
                        <Text style={styles.statBoxValue}>
                          {selectedUser.stats?.accuracy || 0}%
                        </Text>
                        <Text style={styles.statBoxLabel}>Accuracy</Text>
                      </View>
                    </View>
                  </>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function UserCard({
  user,
  onViewDetails,
}: {
  user: UserProfile;
  onViewDetails: () => void;
}) {
  const isAdmin = user.role === 'admin';

  return (
    <Card style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.userInfo}>
          <Text style={styles.userEmail}>{user.email || 'No email'}</Text>
          {user.full_name && (
            <Text style={styles.userName}>{user.full_name}</Text>
          )}
          <View style={styles.userMeta}>
            <Text style={styles.userMetaText}>
              Joined: {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
            </Text>
          </View>
        </View>
        {isAdmin && (
          <View style={styles.adminBadge}>
            <Shield size={16} color={colors.surface} />
            <Text style={styles.adminBadgeText}>Admin</Text>
          </View>
        )}
      </View>

      <View style={styles.userStats}>
        <View style={styles.userStat}>
          <Text style={styles.userStatValue}>{user.stats?.total_questions || 0}</Text>
          <Text style={styles.userStatLabel}>Questions</Text>
        </View>
        <View style={styles.userStat}>
          <Text style={styles.userStatValue}>{user.stats?.accuracy || 0}%</Text>
          <Text style={styles.userStatLabel}>Accuracy</Text>
        </View>
      </View>

      <View style={styles.userActions}>
        <TouchableOpacity style={styles.actionButton} onPress={onViewDetails}>
          <Text style={styles.actionText}>View Details</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  toolbar: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
  },
  loadingContainer: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 14,
    color: colors.text.secondary,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text.primary,
    marginTop: spacing.sm,
  },
  statLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  userCard: {
    marginBottom: spacing.md,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  userInfo: {
    flex: 1,
  },
  userEmail: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  userName: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  userMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  userMetaText: {
    fontSize: 12,
    color: colors.text.tertiary,
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  adminBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.surface,
  },
  userStats: {
    flexDirection: 'row',
    gap: spacing.xl,
    marginBottom: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  userStat: {
    alignItems: 'center',
  },
  userStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
  },
  userStatLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  userActions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  actionButton: {
    paddingVertical: spacing.xs,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
  },
  detailScroll: {
    maxHeight: '90%',
  },
  detailSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  roleDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  roleEditContainer: {
    gap: spacing.md,
  },
  roleButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  roleButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  roleButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  roleButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  roleButtonTextActive: {
    color: colors.primary,
  },
  roleEditActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    marginHorizontal: spacing.xs,
    alignItems: 'center',
  },
  statBoxValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  statBoxLabel: {
    fontSize: 11,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
});
