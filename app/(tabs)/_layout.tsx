import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { initializeApp } from 'firebase/app';
import type { User } from 'firebase/auth';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDocs, getFirestore, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Firebase configuration (replace with your own)
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket",
  messagingSenderId: "your-messaging-sender-id",
  appId: "your-app-id"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

function Layout() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<{ id: string; text: string }[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        fetchNotes(user.uid);
      } else {
        setUser(null);
        setNotes([]);
      }
    });
    return unsubscribe;
  }, []);

  const fetchNotes = async (uid: string) => {
    const q = query(collection(db, `users/${uid}/notes`));
    const querySnapshot = await getDocs(q);
    const notesList = querySnapshot.docs.map(doc => ({
      id: doc.id,
      text: doc.data().text ?? ''
    }));
    setNotes(notesList);
  };

  const addNote = async () => {
    if (user && note) {
      await addDoc(collection(db, `users/${user.uid}/notes`), { text: note });
      setNote('');
      fetchNotes(user.uid);
    }
  };

  const deleteNote = async (id: string) => {
    if (user) {
      await deleteDoc(doc(db, `users/${user.uid}/notes`, id));
      fetchNotes(user.uid);
    }
  };

  const filteredNotes = notes.filter(note => note.text.toLowerCase().includes(search.toLowerCase()));

  if (!user) {
    const handleLogin = () => {
      if (!email || !password) {
        Alert.alert('Error', 'Please enter both email and password.');
        return;
      }
      signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          setUser(userCredential.user);
        })
        .catch((error) => alert(error.message));
    };

    return (
      <LinearGradient
        colors={["#667eea", "#764ba2"]}
        style={styles.background}
      >
        <View style={styles.container}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>📝</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#aaa"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholderTextColor="#aaa"
              />
            </View>

            <TouchableOpacity style={[styles.button, { backgroundColor: '#e53e3e' }]} onPress={handleLogin}>
              <Text style={[styles.buttonText, { color: '#fff' }]}>Login</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/RegisterScreen')}>
              <Text style={styles.link}>Don't have an account? Register</Text>
            </TouchableOpacity>
            <Text style={styles.website}>www.cybernetic.lk</Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={["#667eea", "#764ba2"]}
      style={styles.background}
    >
      <View style={styles.container}>
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>📝</Text>
        </View>
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Search Notes</Text>
            <TextInput
              style={styles.input}
              placeholder="Search notes"
              value={search}
              onChangeText={setSearch}
              placeholderTextColor="#aaa"
            />
          </View>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>New Note</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter new note"
              value={note}
              onChangeText={setNote}
              placeholderTextColor="#aaa"
            />
          </View>
          <TouchableOpacity style={styles.button} onPress={addNote}>
            <Text style={styles.buttonText}>Add Note</Text>
          </TouchableOpacity>
          <FlatList
            data={filteredNotes}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={styles.noteContainer}>
                <Text style={styles.noteText}>{item.text}</Text>
                <Button title="Delete" onPress={() => deleteNote(item.id)} color="red" />
              </View>
            )}
          />
          <Text style={styles.website}>www.cybernetic.lk</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

export default Layout;

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoText: {
    fontSize: 60,
    marginBottom: 10,
  },
  formContainer: {
    width: '100%',
    maxWidth: 350,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 5,
    fontWeight: '500',
  },
  input: {
    width: '100%',
    height: 50,
    borderColor: '#fff',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    color: '#fff',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  buttonText: {
    color: '#667eea',
    fontSize: 18,
    fontWeight: 'bold',
  },
  link: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  website: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 10,
  },
  noteContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  noteText: {
    fontSize: 16,
    color: '#fff',
  },
});