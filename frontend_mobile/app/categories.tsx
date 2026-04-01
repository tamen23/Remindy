import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Swipeable from 'react-native-gesture-handler/Swipeable';

import { categoryService } from '@/services/api';
import type { Category } from '@/services/api';

export default function CategoriesScreen() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [adding, setAdding] = useState(false);

  // Form states for new category
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#4f46e5');

  // Load categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      Alert.alert('Erreur', 'Impossible de charger les catégories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async () => {
    if (!newName.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir un nom pour la catégorie');
      return;
    }

    try {
      setAdding(true);
      await categoryService.create({
        name: newName.trim(),
        icon: '',
        color: newColor,
      });
      
      setIsAddModalVisible(false);
      setNewName('');
      fetchCategories();
    } catch (error) {
      console.error('Error creating category:', error);
      Alert.alert('Erreur', 'Impossible de créer la catégorie');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    if (category.isSystem) {
      Alert.alert('Action non autorisée', 'Les catégories par défaut ne peuvent pas être supprimées.');
      return;
    }

    Alert.alert(
      'Supprimer',
      `Voulez-vous vraiment supprimer la catégorie "${category.name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Supprimer', 
          style: 'destructive',
          onPress: async () => {
            try {
              await categoryService.delete(category.id);
              fetchCategories();
            } catch (error) {
              console.error('Error deleting category:', error);
              Alert.alert('Erreur', 'Impossible de supprimer cette catégorie');
            }
          }
        }
      ]
    );
  };

  const renderRightActions = (category: Category) => {
    if (category.isSystem) return null;

    return (
      <TouchableOpacity 
        style={styles.deleteAction}
        onPress={() => handleDeleteCategory(category)}
      >
        <Ionicons name="trash" size={24} color="#fff" />
        <Text style={styles.deleteActionText}>Supprimer</Text>
      </TouchableOpacity>
    );
  };

  const renderCategoryItem = (category: Category) => (
    <Swipeable 
      key={category.id} 
      renderRightActions={() => renderRightActions(category)}
      friction={2}
      rightThreshold={40}
    >
      <View style={styles.categoryItem}>
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryName}>{category.name}</Text>
        </View>
        <Ionicons 
          name={category.isSystem ? "lock-closed-outline" : "chevron-back-outline"} 
          size={16} 
          color="#9ca3af" 
        />
      </View>
    </Swipeable>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: 'Catégories',
          headerShown: true,
          headerStyle: { backgroundColor: '#06071D' },
          headerTintColor: '#fff',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={{ marginLeft: 16 }}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity 
              onPress={() => setIsAddModalVisible(true)}
              style={{ marginRight: 16 }}
            >
              <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>
          )
        }}
      />

      <View style={styles.container}>
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color="#6366f1" />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            
            <View style={styles.listContainer}>
              {categories.length === 0 ? (
                <Text style={styles.emptyText}>Aucune catégorie</Text>
              ) : (
                categories.map(renderCategoryItem)
              )}
            </View>
            
          </ScrollView>
        )}
      </View>

      {/* Add Modal */}
      <Modal
        visible={isAddModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Créer une catégorie</Text>
            
            <Text style={styles.inputLabel}>Nom de la catégorie</Text>
            <TextInput
              style={styles.input}
              value={newName}
              onChangeText={setNewName}
              placeholder="Ex: Streaming, Loyer..."
              placeholderTextColor="#9ca3af"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setIsAddModalVisible(false)}
                disabled={adding}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.saveButton, adding && styles.disabledButton]}
                onPress={handleAddCategory}
                disabled={adding}
              >
                {adding ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>Créer</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#06071D',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  listContainer: {
    backgroundColor: '#1E1F35',
    borderRadius: 12,
    overflow: 'hidden',
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#1E1F35',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryName: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  emptyText: {
    color: '#9ca3af',
    padding: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  deleteAction: {
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    width: 90,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  deleteActionText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1E1F35',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    color: '#e0e7ff',
    fontSize: 14,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#2a2a5e',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#4f46e5',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#4f46e5',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    marginLeft: 8,
    backgroundColor: '#4f46e5',
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});