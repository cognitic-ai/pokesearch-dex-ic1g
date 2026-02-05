import { Image } from "expo-image";
import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import * as AC from "@bacons/apple-colors";
import { useFavorites, Pokemon } from "@/context/favorites-context";
import { getTypeColor, formatPokemonId, capitalize } from "@/utils/pokemon-types";

interface PokemonCardProps {
  pokemon: Pokemon;
}

export default function PokemonCard({ pokemon }: PokemonCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(pokemon.id);
  const primaryType = pokemon.types[0];
  const bgColor = getTypeColor(primaryType);

  return (
    <Link href={`/pokemon/${pokemon.id}`} asChild>
      <Link.Trigger>
        <Pressable
          style={({ pressed }) => ({
            flex: 1,
            backgroundColor: bgColor,
            borderRadius: 16,
            borderCurve: "continuous",
            padding: 12,
            minHeight: 140,
            opacity: pressed ? 0.8 : 1,
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          })}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
            <Text
              style={{
                color: "rgba(255,255,255,0.5)",
                fontSize: 12,
                fontWeight: "700",
              }}
            >
              {formatPokemonId(pokemon.id)}
            </Text>
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                toggleFavorite(pokemon);
              }}
              hitSlop={8}
            >
              {process.env.EXPO_OS === "ios" ? (
                <Image
                  source={favorite ? "sf:heart.fill" : "sf:heart"}
                  style={{ width: 20, height: 20, tintColor: favorite ? "#FF6B6B" : "rgba(255,255,255,0.7)" }}
                />
              ) : (
                <Text style={{ fontSize: 18 }}>{favorite ? "❤️" : "🤍"}</Text>
              )}
            </Pressable>
          </View>

          <Text
            style={{
              color: "#fff",
              fontSize: 16,
              fontWeight: "700",
              marginTop: 4,
            }}
          >
            {capitalize(pokemon.name)}
          </Text>

          <View style={{ flexDirection: "row", gap: 4, marginTop: 6, flexWrap: "wrap" }}>
            {pokemon.types.map((type) => (
              <View
                key={type}
                style={{
                  backgroundColor: "rgba(255,255,255,0.25)",
                  borderRadius: 10,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                }}
              >
                <Text style={{ color: "#fff", fontSize: 10, fontWeight: "600" }}>
                  {capitalize(type)}
                </Text>
              </View>
            ))}
          </View>

          <Image
            source={{ uri: pokemon.sprite }}
            style={{
              width: 80,
              height: 80,
              position: "absolute",
              bottom: 4,
              right: 4,
            }}
            contentFit="contain"
          />
        </Pressable>
      </Link.Trigger>
      <Link.Preview />
    </Link>
  );
}
