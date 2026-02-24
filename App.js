import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export default function SyncApp() {
  const [task, setTask] = useState('');
  const [items, setItems] = useState([]);
  const [isConnected, setIsConnected] = useState(true);

  // TODO: 1. ติดตั้งความเชื่อมต่อ NetInfo
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      console.log('Connection state:', state.isConnected);
      setIsConnected(state.isConnected);
      if (state.isConnected) {
        // TODO: เมื่อเชื่อมต่ออินเทอร์เน็ต ให้เรียก syncQueue()
        console.log('✅ Connected! Starting auto-sync...');
        syncQueue();
      }
    });
    
    // Initialize network state
    NetInfo.fetch().then(state => {
      setIsConnected(state.isConnected);
    });

    return () => unsubscribe();
  }, [items]); // Add items dependency so syncQueue has latest state

  // TODO: 2. โหลด Task ที่เก็บไว้ใน AsyncStorage เมื่อแอปเริ่มต้น
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem('tasks');
      if (storedTasks) {
        const parsedTasks = JSON.parse(storedTasks);
        setItems(parsedTasks);
        console.log('Loaded tasks:', parsedTasks);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const addTask = async () => {
    if (!task.trim()) return;

    // TODO: 2. สร้าง State และ AsyncStorage (Queue) พร้อม Unique ID
    const newItem = {
      id: Date.now().toString(),
      title: task,
      status: 'pending'
    };

    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    setTask('');

    // Save to AsyncStorage
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(updatedItems));
      console.log('Task added:', newItem);
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const syncQueue = async () => {
    // TODO: 3. ส่วนการค้นหา 'pending' ทั้งหมดจาก AsyncStorage
    // TODO: 4. หลุดส่ง POST request ไปที่ https://jsonplaceholder.typicode.com/posts
    // TODO: 5. สำหรับสำเร็จ ให้เปลี่ยนเป็น 'synced' ใน AsyncStorage และ State

    // Load latest tasks from AsyncStorage
    const storedTasks = await AsyncStorage.getItem('tasks');
    if (!storedTasks) {
      console.log('No tasks in storage');
      return;
    }

    const allTasks = JSON.parse(storedTasks);
    const pendingTasks = allTasks.filter(item => item.status === 'pending');
    
    if (pendingTasks.length === 0) {
      console.log('No pending tasks to sync');
      return;
    }

    console.log('🔄 Starting sync of', pendingTasks.length, 'pending tasks');

    let syncedCount = 0;
    const updatedTasks = [...allTasks];

    for (const pendingTask of pendingTasks) {
      try {
        // POST request to server
        const response = await axios.post(
          'https://jsonplaceholder.typicode.com/posts',
          {
            title: pendingTask.title,
            body: pendingTask.id,
            userId: 1
          },
          { timeout: 5000 }
        );

        if (response.status === 201) {
          console.log('✅ Task synced successfully:', pendingTask.title);
          
          // Update task status to 'synced' (duplicate prevention)
          const taskIndex = updatedTasks.findIndex(item => item.id === pendingTask.id);
          if (taskIndex !== -1 && updatedTasks[taskIndex].status === 'pending') {
            updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], status: 'synced' };
            syncedCount++;
          }
        }
      } catch (error) {
        console.error('❌ Error syncing task:', pendingTask.title, error.message);
        // Keep status as 'pending' until successful sync
      }
    }

    // Update state and storage with all synced tasks
    if (syncedCount > 0) {
      setItems(updatedTasks);
      await AsyncStorage.setItem('tasks', JSON.stringify(updatedTasks));
      console.log(`✅ Successfully synced ${syncedCount} tasks!`);
    }
  };

  const clearAllTasks = async () => {
    try {
      await .removeItem('tasks');
      setItems([]);
      console.log('🗑️ All tasks deleted');
    } catch (error) {
      console.error('Error clearing tasks:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* TODO: 1. สิ่งประกาศ (Status Banner) */}
      <View
        style={[
          styles.statusBanner,
          { backgroundColor: isConnected ? 'green' : 'red' }
        ]}
      >
        <Text style={styles.statusText}>
          {isConnected ? '🟢 Online' : '🔴 Offline'}
        </Text>
      </View>

      {/* Input Section */}
      <TextInput
        style={styles.input}
        value={task}
        onChangeText={setTask}
        placeholder="What needs to be done?"
        placeholderTextColor="#999"
      />
      <Button title="Add Task" onPress={addTask} color="#007AFF" />
      
      <View style={styles.buttonRow}>
        <Button title="Clear All" onPress={clearAllTasks} color="#dc2626" />
      </View>

      {/* Task List */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.itemText}>{item.title}</Text>
            <Text
              style={
                item.status === 'synced' ? styles.synced : styles.pending
              }
            >
              {item.status === 'synced' ? '✅ Synced' : '🔄 Pending'}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tasks yet. Add one to get started!</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  statusBanner: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  statusText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    backgroundColor: 'white',
    fontSize: 16,
  },
  buttonRow: {
    marginBottom: 15,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: 'white',
    marginVertical: 5,
    borderRadius: 8,
    elevation: 2,
  },
  itemText: {
    fontSize: 16,
    flex: 1,
    color: '#333',
  },
  synced: {
    color: 'green',
    fontWeight: 'bold',
    fontSize: 14,
  },
  pending: {
    color: 'orange',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontSize: 16,
  },
});
