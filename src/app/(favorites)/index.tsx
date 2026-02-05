import { useCallback } from "react";
import { View, Text, FlatList, useWindowDimensions } from "react-native";
import * as AC from "@bacons/apple-colors";
import PokemonCard from "@/components/pokemon-card";
import { useFavorites, Pokemon } from "@/context/favorites-context";

export default function FavoritesScreen() {
  const { width } = useWindowDimensions();
  const { favorites } = useFavorites();

  const numColumns = width > 600 ? 3 : 2;
  const cardWidth = (width - 32 - (numColumns - 1) * 12) / numColumns;

  const renderItem = useCallback(
    ({ item }: { item: Pokemon }) => (
      <View style={{ width: cardWidth }}>
        <PokemonCard pokemon={item} />
      </View>
    ),
    [cardWidth]
  );

  const keyExtractor = useCallback((item: Pokemon) => item.id.toString(), []);

  return (
    <FlatList
      data={favorites}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={numColumns}
      key={numColumns}
      contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
      columnWrapperStyle={favorites.length > 1 ? { gap: 12 } : undefined}
      contentInsetAdjustmentBehavior="automatic"
      ListEmptyComponent={
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text style={{ fontSize: 64, marginBottom: 16 }}>💔</Text>
          <Text style={{ color: AC.label, fontSize: 20, fontWeight: "600" }}>
            No Favorites Yet
          </Text>
          <Text
            style={{
              color: AC.secondaryLabel,
              fontSize: 15,
              marginTop: 8,
              textAlign: "center",
              paddingHorizontal: 40,
            }}
          >
            Tap the heart icon on any Pokémon to add it to your favorites
          </Text>
        </View>
      }
    />
  );
}
