import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import "../global.css";

type Entry =
  | {
      type: "Preco";
      id: string;
      code: string;
      precoConcorrente: string;
      doc_num?: number;
    }
  | {
      type: "Estoque";
      id: string;
      code: string;
      quantity: string;
      doc_num?: number;
    };

export default function Index() {
  const [mode, setMode] = useState<"Preco" | "Estoque">("Preco");

  const [user_id, setUser_ID] = useState("");
  const [code, setCode] = useState("");
  const [quantity, setQuantity] = useState("");
  const [precoConcorrente, setPrecoConcorrente] =
    useState("");

  const [registry, setRegistry] = useState<Entry[]>([]);

  // FETCH REGISTRY
  async function fetch_registry() {
    try {
      const res = await fetch(
        `${process.env.EXPO_PUBLIC_URL}/api`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            route: "get_registry",
          }),
        }
      );

      const data = await res.json();

      const parsed: Entry[] = data.map((item: any) => {
        if (item.product_price !== undefined) {
          return {
            type: "Preco",
            id: String(item.user_id),
            code: String(item.product_code),
            precoConcorrente:
              item.product_price ?? "",
            doc_num: item.doc_num,
          };
        }

        return {
          type: "Estoque",
          id: String(item.user_id),
          code: String(item.product_code),
          quantity: String(item.product_qtd ?? ""),
          doc_num: item.doc_num,
        };
      });

      setRegistry(parsed);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    fetch_registry();
  }, []);

  // REFRESH FRONTEND REGISTRY
  async function handle_refresh_registry() {
    // instantly clear UI
    setRegistry([]);

    // fetch again
    await fetch_registry();
  }

  // SEND REGISTRY
  async function handle_send() {
    if (!user_id || !code) return;

    const payload = {
      route: "add_registry",
      data: {
        reg_type:
          mode === "Preco" ? "preço" : "estoque",
        user_id: Number(user_id),
        product_code: code,
        product_price:
          mode === "Preco"
            ? precoConcorrente
            : "",
        product_qtd:
          mode === "Estoque"
            ? quantity
            : null,
      },
    };

    try {
      await fetch(
        `${process.env.EXPO_PUBLIC_URL}/api`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      // refresh 
      fetch_registry();

      // clear inputs
      setUser_ID("");
      setCode("");
      setQuantity("");
      setPrecoConcorrente("");
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <View className="flex-1 bg-neutral-800 px-6 pt-16">
      {/* Title */}
      <Text className="text-white text-3xl font-bold text-center mb-6">
        Painel de Pendências
      </Text>

      {/* Mode selector */}
      <View className="flex-row justify-center gap-3 mb-4">
        <Pressable
          onPress={() => setMode("Preco")}
          className={`px-4 py-2 rounded-md border ${
            mode === "Preco"
              ? "bg-white"
              : "border-white"
          }`}
        >
          <Text
            className={
              mode === "Preco"
                ? "text-black font-bold"
                : "text-white"
            }
          >
            Preço
          </Text>
        </Pressable>

        <Pressable
          onPress={() =>
            setMode("Estoque")
          }
          className={`px-4 py-2 rounded-md border ${
            mode === "Estoque"
              ? "bg-white"
              : "border-white"
          }`}
        >
          <Text
            className={
              mode === "Estoque"
                ? "text-black font-bold"
                : "text-white"
            }
          >
            Estoque
          </Text>
        </Pressable>
      </View>

      {/* Inputs */}
      <View className="gap-4">
        <TextInput
          placeholder="ID"
          placeholderTextColor="#a3a3a3"
          className="w-full border border-white rounded-md text-white px-4 py-3 text-center"
          maxLength={3}
          keyboardType="numeric"
          value={user_id}
          onChangeText={setUser_ID}
        />

        <TextInput
          placeholder="Code"
          placeholderTextColor="#a3a3a3"
          className="w-full border border-white rounded-md text-white px-4 py-3 text-center"
          value={code}
          onChangeText={setCode}
        />

        {mode === "Preco" && (
          <TextInput
            placeholder="Preço Concorrente"
            placeholderTextColor="#a3a3a3"
            className="w-full border border-white rounded-md text-white px-4 py-3 text-center"
            value={precoConcorrente}
            onChangeText={
              setPrecoConcorrente
            }
          />
        )}

        {mode === "Estoque" && (
          <TextInput
            placeholder="Quantidade"
            placeholderTextColor="#a3a3a3"
            className="w-full border border-white rounded-md text-white px-4 py-3 text-center"
            value={quantity}
            onChangeText={setQuantity}
          />
        )}
      </View>

      {/* Registry */}
      <View className="flex-1 mt-6">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-white text-lg font-semibold">
            Pendências
          </Text>

          <Pressable
            onPress={
              handle_refresh_registry
            }
            className="px-3 py-1 border border-neutral-600 rounded-md active:opacity-70"
          >
            <Text className="text-neutral-400 text-xs">
              Atualizar
            </Text>
          </Pressable>
        </View>

        <ScrollView className="flex-1">
          {registry.map((item, index) => (
            <View
              key={index}
              className="border border-neutral-600 rounded-md p-3 mb-2"
            >
              {item.doc_num && (
                <Text className="text-neutral-400 mb-1">
                  #{item.doc_num}
                </Text>
              )}

              <Text className="text-white font-bold">
                {item.type}
              </Text>

              <Text className="text-white">
                ID: {item.id}
              </Text>

              <Text className="text-white">
                Code: {item.code}
              </Text>

              {"quantity" in item && (
                <Text className="text-white">
                  Qty: {item.quantity}
                </Text>
              )}

              {"precoConcorrente" in item && (
                <Text className="text-white">
                  Concorrente:{" "}
                  {item.precoConcorrente}
                </Text>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Send Button */}
      <View className="pb-6">
        <Pressable
          onPress={handle_send}
          className="bg-white w-full rounded-md py-3 items-center active:opacity-70"
        >
          <Text className="text-neutral-800 font-bold text-base">
            Enviar
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
