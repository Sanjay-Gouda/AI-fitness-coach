import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from "react-native";
import axios from "axios";
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import SplashScreen from "./Splashscreen";
import { Picker } from "@react-native-picker/picker";

const fitness_goals = [
  { label: "Lose Weight", value: "lose_weight" },
  { label: "Build Muscle", value: "build_muscle" },
  { label: "Improve Stamina", value: "stamina" },
  { label: "Stay Fit", value: "stay_fit" },
];

export default function App() {
  const [goal, setGoal] = useState("arms");
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(false);

  console.log("TESTING GIT HUB"); // prod fix

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [showList, setShowList] = useState(false);

  if (!fontsLoaded) {
    return <ActivityIndicator size="large" style={{ flex: 1 }} />;
  }

  const fetchWorkout = async () => {
    setLoading(true);
    setWorkout(null);

    try {
      const res = await axios.post("http://192.168.1.6:8000/api/workout", {
        goal,
        experience: "beginner",
        equipment: "none",
        duration_minutes: 30,
        days_per_week: 3,
      });

      if (res.data.success) {
        setWorkout(res.data.plan);
      } else {
        alert("Failed to get workout: " + (res.data.error || "Unknown error"));
      }
    } catch (err) {
      console.error(err);
      alert("Error fetching workout. Make sure backend is running!");
    }

    setLoading(false);
  };

  const renderExercises = (exercises) =>
    exercises.map((ex, i) => (
      <View key={i} style={styles.exerciseCard}>
        <Text style={styles.exerciseName}>{ex.name}</Text>
        <Text style={styles.exerciseText}>
          {ex.sets} × {ex.reps_or_time} | Rest: {ex.rest_seconds}s
        </Text>
        {ex.notes ? <Text style={styles.exerciseNote}>{ex.notes}</Text> : null}
      </View>
    ));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ padding: 20 }}>
          <Text style={styles.appTitle}>AI Fitness Coach 🏋️</Text>

          <Text style={styles.label}>Workout Preferences</Text>

          <Text style={styles.label}>What’s your goal?</Text>

          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => {
              setShowList(!showList);
            }}
          >
            <Text style={styles.dropdownText}>
              {goal
                ? fitness_goals.find((g) => g.value === goal)?.label
                : "Select your goal"}
            </Text>
          </TouchableOpacity>
          {showList && (
            <View style={styles.listContainer}>
              <FlatList
                data={fitness_goals}
                keyExtractor={(item) => item.value}
                renderItem={(item) => (
                  <TouchableOpacity
                    style={styles.listItem}
                    onPress={() => {
                      setGoal(item.value);
                      setShowList(false);
                    }}
                  >
                    <Text style={{ color: "black" }}>{item.label}SSS</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
          <TextInput
            style={styles.input}
            placeholder="e.g. arms, chest, legs"
            value={goal}
            onChangeText={setGoal}
            placeholderTextColor="#999"
          />

          <TouchableOpacity style={styles.button} onPress={fetchWorkout}>
            <Text style={styles.buttonText}>Generate Plan</Text>
          </TouchableOpacity>
        </View>
        {loading && (
          <ActivityIndicator
            size="large"
            color="#000"
            style={{ marginTop: 20 }}
          />
        )}

        {workout && (
          <View style={{ padding: 20 }}>
            <Text style={styles.planTitle}>{workout.title}</Text>
            <Text style={styles.subText}>
              Level: {workout.level} | {workout.duration_minutes} mins
            </Text>

            <Text style={styles.sectionTitle}>🔥 Warmup</Text>
            {/* {renderExercises(workout.warmup)} */}
            {workout.warmup.length > 0 ? (
              <Text>{workout?.warmup}</Text>
            ) : (
              <Text
                style={{ fontFamily: "Inter_400Regular", color: "#6B7280" }}
              >
                No warmup exercises
              </Text>
            )}

            <Text style={styles.sectionTitle}>💪 Exercises</Text>
            {renderExercises(workout.exercises)}

            <Text style={styles.sectionTitle}>🧘 Cooldown</Text>
            {/* {renderExercises(workout.cooldown)} */}

            {workout.cooldown?.length > 0 ? (
              <Text>{workout?.cooldown}</Text>
            ) : (
              <Text
                style={{ fontFamily: "Inter_400Regular", color: "#6B7280" }}
              >
                No Cooldown exercises
              </Text>
            )}

            {workout.note ? (
              <Text style={styles.note}>{workout.note}</Text>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB", padding: 20 },
  appTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    marginBottom: 20,
    textAlign: "center",
  },
  label: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    fontFamily: "Inter_400Regular",
  },
  button: {
    backgroundColor: "#000",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold" },
  planTitle: { fontSize: 22, fontFamily: "Inter_700Bold", marginBottom: 6 },
  subText: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 15,
    fontFamily: "Inter_400Regular",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginTop: 20,
    marginBottom: 8,
  },
  exerciseCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  exerciseName: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  exerciseText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#374151",
  },
  exerciseNote: {
    fontSize: 13,
    fontStyle: "italic",
    color: "#6B7280",
    marginTop: 4,
  },
  note: {
    marginTop: 20,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#374151",
  },
  label: {
    fontSize: 18,
    marginBottom: 10,
    fontWeight: "600",
  },
  dropdown: {
    padding: 15,
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
  },
  dropdownText: {
    fontSize: 16,
  },
  listContainer: {
    marginTop: 5,
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    maxHeight: 180,
  },
  listItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  listText: {
    fontSize: 16,
  },
  result: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: "500",
    color: "green",
  },
});
