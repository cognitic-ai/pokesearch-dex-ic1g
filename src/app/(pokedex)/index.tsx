import { useEffect, useState, useMemo, useCallback } from "react";
import { View, Text, FlatList, ActivityIndicator, useWindowDimensions } from "react-native";
import { useNavigation } from "expo-router";
import * as AC from "@bacons/apple-colors";
import PokemonCard from "@/components/pokemon-card";
import TypeFilter from "@/components/type-filter";
import { Pokemon } from "@/context/favorites-context";
import { capitalize } from "@/utils/pokemon-types";

interface PokemonListResult {
  name: string;
  url: string;
}

interface PokemonDetails {
  id: number;
  name: string;
  types: { type: { name: string } }[];
  sprites: { other: { "official-artwork": { front_default: string } } };
}

export default function PokedexScreen() {
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const numColumns = width > 600 ? 3 : 2;
  const cardWidth = (width - 32 - (numColumns - 1) * 12) / numColumns;

  useEffect(() => {
    navigation.setOptions({
      headerSearchBarOptions: {
        placeholder: "Search Pokémon",
        onChangeText: (event: any) => setSearch(event.nativeEvent.text),
        onCancelButtonPress: () => setSearch(""),
      },
    });
  }, [navigation]);

  useEffect(() => {
    async function fetchPokemon() {
      try {
        const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=151");
        const data = await response.json();
        const results: PokemonListResult[] = data.results;

        const pokemonDetails = await Promise.all(
          results.map(async (p) => {
            const detailResponse = await fetch(p.url);
            const details: PokemonDetails = await detailResponse.json();
            return {
              id: details.id,
              name: details.name,
              types: details.types.map((t) => t.type.name),
              sprite: details.sprites.other["official-artwork"].front_default,
            };
          })
        );

        setPokemon(pokemonDetails);
      } catch (error) {
        console.error("Failed to fetch Pokemon:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchPokemon();
  }, []);

  const filteredPokemon = useMemo(() => {
    let filtered = pokemon;

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.id.toString().includes(searchLower)
      );
    }

    if (selectedType) {
      filtered = filtered.filter((p) => p.types.includes(selectedType));
    }

    return filtered;
  }, [pokemon, search, selectedType]);

  const renderItem = useCallback(
    ({ item }: { item: Pokemon }) => (
      <View style={{ width: cardWidth }}>
        <PokemonCard pokemon={item} />
      </View>
    ),
    [cardWidth]
  );

  const keyExtractor = useCallback((item: Pokemon) => item.id.toString(), []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={AC.systemBlue as unknown as string} />
        <Text style={{ marginTop: 12, color: AC.secondaryLabel, fontSize: 16 }}>
          Loading Pokédex...
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={filteredPokemon}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        numColumns={numColumns}
        key={numColumns}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        columnWrapperStyle={{ gap: 12 }}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={
          <View style={{ marginBottom: 8 }}>
            <TypeFilter selectedType={selectedType} onSelectType={setSelectedType} />
          </View>
        }
        ListEmptyComponent={
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>🔍</Text>
            <Text style={{ color: AC.label, fontSize: 18, fontWeight: "600" }}>
              No Pokémon found
            </Text>
            <Text style={{ color: AC.secondaryLabel, fontSize: 14, marginTop: 4 }}>
              Try a different search or filter
            </Text>
          </View>
        }
      />
    </View>
  );
}
