import { useEffect, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator, Pressable } from "react-native";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { Image } from "expo-image";
import * as AC from "@bacons/apple-colors";
import { useFavorites } from "@/context/favorites-context";
import { getTypeColor, formatPokemonId, capitalize } from "@/utils/pokemon-types";

interface PokemonDetails {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  abilities: { ability: { name: string }; is_hidden: boolean }[];
  sprites: { other: { "official-artwork": { front_default: string } } };
}

interface PokemonSpecies {
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
  genera: { genus: string; language: { name: string } }[];
}

const STAT_COLORS: Record<string, string> = {
  hp: "#FF5959",
  attack: "#F5AC78",
  defense: "#FAE078",
  "special-attack": "#9DB7F5",
  "special-defense": "#A7DB8D",
  speed: "#FA92B2",
};

export default function PokemonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [details, setDetails] = useState<PokemonDetails | null>(null);
  const [species, setSpecies] = useState<PokemonSpecies | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDetails() {
      try {
        const [detailsRes, speciesRes] = await Promise.all([
          fetch(`https://pokeapi.co/api/v2/pokemon/${id}`),
          fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`),
        ]);

        const detailsData = await detailsRes.json();
        const speciesData = await speciesRes.json();

        setDetails(detailsData);
        setSpecies(speciesData);
      } catch (error) {
        console.error("Failed to fetch Pokemon details:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDetails();
  }, [id]);

  useEffect(() => {
    if (!details) return;

    const pokemon = {
      id: details.id,
      name: details.name,
      types: details.types.map((t) => t.type.name),
      sprite: details.sprites.other["official-artwork"].front_default,
    };

    const favorite = isFavorite(details.id);

    navigation.setOptions({
      title: capitalize(details.name),
      headerRight: () => (
        <Pressable onPress={() => toggleFavorite(pokemon)} hitSlop={8}>
          {process.env.EXPO_OS === "ios" ? (
            <Image
              source={favorite ? "sf:heart.fill" : "sf:heart"}
              style={{ width: 24, height: 24, tintColor: favorite ? "#FF6B6B" : AC.label }}
            />
          ) : (
            <Text style={{ fontSize: 24 }}>{favorite ? "❤️" : "🤍"}</Text>
          )}
        </Pressable>
      ),
    });
  }, [details, isFavorite, toggleFavorite, navigation]);

  if (loading || !details) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={AC.systemBlue as unknown as string} />
      </View>
    );
  }

  const primaryType = details.types[0].type.name;
  const bgColor = getTypeColor(primaryType);

  const flavorText = species?.flavor_text_entries
    .find((e) => e.language.name === "en")
    ?.flavor_text.replace(/\f/g, " ")
    .replace(/\n/g, " ");

  const genus = species?.genera.find((g) => g.language.name === "en")?.genus;

  const maxStat = Math.max(...details.stats.map((s) => s.base_stat));

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 40 }}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View
        style={{
          backgroundColor: bgColor,
          paddingTop: 20,
          paddingBottom: 40,
          alignItems: "center",
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
        }}
      >
        <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, fontWeight: "700" }}>
          {formatPokemonId(details.id)}
        </Text>

        <Image
          source={{ uri: details.sprites.other["official-artwork"].front_default }}
          style={{ width: 220, height: 220 }}
          contentFit="contain"
        />

        <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
          {details.types.map((t) => (
            <View
              key={t.type.name}
              style={{
                backgroundColor: "rgba(255,255,255,0.25)",
                paddingHorizontal: 16,
                paddingVertical: 6,
                borderRadius: 20,
              }}
            >
              <Text style={{ color: "#fff", fontSize: 14, fontWeight: "600" }}>
                {capitalize(t.type.name)}
              </Text>
            </View>
          ))}
        </View>

        {genus && (
          <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, marginTop: 8 }}>
            {genus}
          </Text>
        )}
      </View>

      <View style={{ padding: 20, gap: 24 }}>
        {flavorText && (
          <Text
            selectable
            style={{
              color: AC.secondaryLabel,
              fontSize: 15,
              lineHeight: 22,
              textAlign: "center",
            }}
          >
            {flavorText}
          </Text>
        )}

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
            backgroundColor: AC.secondarySystemBackground,
            borderRadius: 16,
            borderCurve: "continuous",
            padding: 16,
          }}
        >
          <View style={{ alignItems: "center" }}>
            <Text style={{ color: AC.secondaryLabel, fontSize: 12 }}>Height</Text>
            <Text style={{ color: AC.label, fontSize: 18, fontWeight: "600" }}>
              {(details.height / 10).toFixed(1)} m
            </Text>
          </View>
          <View style={{ width: 1, backgroundColor: AC.separator }} />
          <View style={{ alignItems: "center" }}>
            <Text style={{ color: AC.secondaryLabel, fontSize: 12 }}>Weight</Text>
            <Text style={{ color: AC.label, fontSize: 18, fontWeight: "600" }}>
              {(details.weight / 10).toFixed(1)} kg
            </Text>
          </View>
        </View>

        <View>
          <Text
            style={{
              color: AC.label,
              fontSize: 18,
              fontWeight: "700",
              marginBottom: 12,
            }}
          >
            Base Stats
          </Text>
          <View style={{ gap: 10 }}>
            {details.stats.map((stat) => (
              <View key={stat.stat.name} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Text
                  style={{
                    color: AC.secondaryLabel,
                    fontSize: 12,
                    width: 70,
                    textTransform: "uppercase",
                  }}
                >
                  {stat.stat.name.replace("-", " ").replace("special", "sp.")}
                </Text>
                <Text
                  style={{
                    color: AC.label,
                    fontSize: 14,
                    fontWeight: "600",
                    width: 36,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {stat.base_stat}
                </Text>
                <View
                  style={{
                    flex: 1,
                    height: 8,
                    backgroundColor: AC.tertiarySystemFill,
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      width: `${(stat.base_stat / 255) * 100}%`,
                      height: "100%",
                      backgroundColor: STAT_COLORS[stat.stat.name] || bgColor,
                      borderRadius: 4,
                    }}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View>
          <Text
            style={{
              color: AC.label,
              fontSize: 18,
              fontWeight: "700",
              marginBottom: 12,
            }}
          >
            Abilities
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {details.abilities.map((a) => (
              <View
                key={a.ability.name}
                style={{
                  backgroundColor: AC.secondarySystemBackground,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 12,
                  borderCurve: "continuous",
                }}
              >
                <Text style={{ color: AC.label, fontSize: 14 }}>
                  {capitalize(a.ability.name.replace("-", " "))}
                  {a.is_hidden && (
                    <Text style={{ color: AC.secondaryLabel }}> (Hidden)</Text>
                  )}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
