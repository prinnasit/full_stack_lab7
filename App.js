import React, { useState } from 'react';
import { StyleSheet, Text, View, Image, Pressable, Alert } from 'react-native';

export default function App() {
  // TODO: สร้าง State สำหรับเก็บข้อมูลสีขอบรูป
  const [borderColor, setBorderColor] = useState('#000000');

  // TODO: 1. สร้าง Logic สำหรับสีเรนดอม
  const handlePress = (platform) => {
    // TODO: Logic สำหรับสีเรนดอม ใช้ Math.random()
    const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16);
    setBorderColor(randomColor);

    // TODO: 2. ปุ่ม State และปุ่มให้ Update color ตามที่กำหนด
    // TODO: 3. ส่ง Alert alert() แสดง Platform ท่ีกด
    Alert.alert(
      platform,
      `You pressed ${platform}!`,
      [
        { text: 'OK', onPress: () => console.log('Alert closed') }
      ]
    );
  };

  return (
    <View style={[styles.container]}>
      {/* Profile Section */}
      <View style={styles.profileContainer}>
        {/* TODO: ทำให้โปรแกรมแสดงรูป */}
        <Image
          source={{
            uri: 'https://via.placeholder.com/150'
          }}
          style={[styles.profileImage, { borderColor: borderColor }]}
        />
        {/* TODO: ทำให้โปรแกรมแสดงชื่อ */}
        <Text style={styles.nameText}>ชื่อนามสกุลของชั้น</Text>
      </View>

      {/* Interaction Section */}
      <View style={styles.interactionView}>
        {/* Buttons Section */}
        <View style={styles.buttonContainer}>
          {/* TODO: สร้าง 3 ปุ่ม Pressable */}
          <Pressable
            style={styles.button}
            onPress={() => handlePress('GitHub')}
          >
            <Text style={styles.buttonText}>GitHub</Text>
          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => handlePress('Facebook')}
          >
            <Text style={styles.buttonText}>Facebook</Text>
          </Pressable>

          <Pressable
            style={styles.button}
            onPress={() => handlePress('LinkedIn')}
          >
            <Text style={styles.buttonText}>LinkedIn</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    // TODO: จัดตำแหน่งใหญ่ๆของแอพพ
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 5,
    // TODO: ทำให้โปรแกรมแสดงสีเรนดอม
    marginBottom: 10,
  },
  nameText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  interactionView: {
    width: '100%',
  },
  buttonContainer: {
    width: '80%',
    alignSelf: 'center',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    marginVertical: 10,
    alignItems: 'center',
    paddingVertical: 10,
    width: '100%',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
