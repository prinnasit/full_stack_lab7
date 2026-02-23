import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import axios from 'axios';

const Stack = createNativeStackNavigator();

function HomeScreen({ navigation, route }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBooks = async () => {
    try {
      const response = await axios.get('https://openlibrary.org/search.json?q=javascript&limit=10');
      const mappedBooks = response.data.docs.map((item, index) => ({
        key: item.key || `book-${index}`,
        title: item.title || 'Untitled',
        isFav: false,
      }));
      setBooks(mappedBooks);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    const favId = route.params?.favId;
    if (!favId || loading) {
      return;
    }

    setBooks((prevBooks) => {
      let changed = false;

      const updatedBooks = prevBooks.map((book) => {
        if (book.key === favId && !book.isFav) {
          changed = true;
          return { ...book, isFav: true };
        }
        return book;
      });

      return changed ? updatedBooks : prevBooks;
    });

    navigation.setParams({ favId: undefined });
  }, [route.params?.favId, loading, navigation]);

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Pressable
              style={styles.bookItem}
              onPress={() => navigation.navigate('Details', { book: item })}
            >
              <Text style={styles.title}>{item.title} {item.isFav ? '❤️' : ''}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

function DetailsScreen({ route, navigation }) {
  const { book } = route.params;
  const [description, setDescription] = useState('Loading...');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDescription = async () => {
      const workId = book.key.split('/').pop();

      try {
        const response = await axios.get(`https://openlibrary.org/works/${workId}.json`);
        const bookDescription = response.data.description;

        if (typeof bookDescription === 'string') {
          setDescription(bookDescription);
        } else if (bookDescription?.value) {
          setDescription(bookDescription.value);
        } else {
          setDescription('No description available.');
        }
      } catch (error) {
        console.error(error);
        setDescription('Unable to load description.');
      } finally {
        setLoading(false);
      }
    };

    fetchDescription();
  }, [book.key]);

  return (
    <View style={styles.container}>
      <Text style={styles.detailTitle}>{book.title}</Text>
      {loading ? (
        <ActivityIndicator size="small" style={styles.loader} />
      ) : (
        <Text style={styles.description}>{description}</Text>
      )}

      <Pressable
        style={styles.favButton}
        onPress={() =>
          navigation.navigate({
            name: 'Home',
            params: { favId: book.key },
            merge: true,
          })
        }
      >
        <Text style={styles.buttonText}>Mark as Favorite ❤️</Text>
      </Pressable>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Details" component={DetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    color: '#222',
    fontSize: 20,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 16,
  },
  bookItem: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    padding: 14,
    marginVertical: 10,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 14,
    color: '#111',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  loader: {
    marginVertical: 8,
  },
  favButton: {
    marginTop: 20,
    backgroundColor: '#111827',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
