import { useSubscriptionStore } from "@/lib/subscriptionStore";
import { formatCurrency } from "@/lib/utils";
import { styled } from "nativewind";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import dayjs from "dayjs";

const SafeAreaView = styled(RNSafeAreaView);

const CATEGORY_COLORS: Record<string, string> = {
  Entertainment: "#ff6b6b",
  "AI Tools": "#b8d4e3",
  "Developer Tools": "#e8def8",
  Design: "#f5c542",
  Productivity: "#95e1d3",
  Other: "#d4d4d4",
};

const Insights = () => {
  const { subscriptions } = useSubscriptionStore();

  const activeSubscriptions = subscriptions.filter(
    (s) => s.status === "active"
  );
  const inactiveSubscriptions = subscriptions.filter(
    (s) => s.status !== "active"
  );

  const totalMonthly = subscriptions.reduce((sum, s) => {
    if (s.billing === "Monthly") return sum + s.price;
    return sum + s.price / 12;
  }, 0);

  const totalYearly = totalMonthly * 12;

  const categorySpending: Record<string, number> = {};
  subscriptions.forEach((s) => {
    const category = s.category || "Other";
    const monthlyPrice =
      s.billing === "Monthly" ? s.price : s.price / 12;
    categorySpending[category] =
      (categorySpending[category] || 0) + monthlyPrice;
  });

  const sortedCategories = Object.entries(categorySpending).sort(
    (a, b) => b[1] - a[1]
  );

  const maxSpending = sortedCategories.length > 0 ? sortedCategories[0][1] : 1;

  const upcomingRenewals = subscriptions
    .filter((s) => s.status === "active" && s.renewalDate)
    .sort(
      (a, b) =>
        new Date(a.renewalDate!).getTime() -
        new Date(b.renewalDate!).getTime()
    )
    .slice(0, 5);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1 p-5" showsVerticalScrollIndicator={false}>
        <Text className="insights-title">Insights</Text>

        <View className="insights-summary-row">
          <View className="insights-summary-card">
            <Text className="insights-summary-label">Monthly</Text>
            <Text className="insights-summary-value">
              {formatCurrency(totalMonthly)}
            </Text>
          </View>
          <View className="insights-summary-card">
            <Text className="insights-summary-label">Yearly</Text>
            <Text className="insights-summary-value">
              {formatCurrency(totalYearly)}
            </Text>
          </View>
        </View>

        <View className="insights-count-row">
          <View className="insights-count-card">
            <Text className="insights-count-value">
              {activeSubscriptions.length}
            </Text>
            <Text className="insights-count-label">Active</Text>
          </View>
          <View className="insights-count-card">
            <Text className="insights-count-value">
              {inactiveSubscriptions.length}
            </Text>
            <Text className="insights-count-label">Inactive</Text>
          </View>
          <View className="insights-count-card">
            <Text className="insights-count-value">
              {subscriptions.length}
            </Text>
            <Text className="insights-count-label">Total</Text>
          </View>
        </View>

        <View className="insights-section">
          <Text className="insights-section-title">Spending by Category</Text>
          {sortedCategories.length > 0 ? (
            sortedCategories.map(([category, amount]) => {
              const percentage = (amount / maxSpending) * 100;
              return (
                <View key={category} className="insights-bar-row">
                  <View className="insights-bar-label-row">
                    <View className="insights-bar-dot-container">
                      <View
                        className="insights-bar-dot"
                        style={{
                          backgroundColor:
                            CATEGORY_COLORS[category] || "#d4d4d4",
                        }}
                      />
                      <Text className="insights-bar-label">{category}</Text>
                    </View>
                    <Text className="insights-bar-amount">
                      {formatCurrency(amount)}
                    </Text>
                  </View>
                  <View className="insights-bar-track">
                    <View
                      className="insights-bar-fill"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor:
                          CATEGORY_COLORS[category] || "#d4d4d4",
                      }}
                    />
                  </View>
                </View>
              );
            })
          ) : (
            <Text className="insights-empty">No subscriptions yet.</Text>
          )}
        </View>

        <View className="insights-section">
          <Text className="insights-section-title">Upcoming Renewals</Text>
          {upcomingRenewals.length > 0 ? (
            upcomingRenewals.map((s) => {
              const daysUntilRenewal = dayjs(s.renewalDate).diff(
                dayjs(),
                "day"
              );
              return (
                <View key={s.id} className="insights-renewal-row">
                  <View className="insights-renewal-info">
                    <Text className="insights-renewal-name" numberOfLines={1}>
                      {s.name}
                    </Text>
                    <Text className="insights-renewal-date">
                      {dayjs(s.renewalDate).format("MMM DD, YYYY")}
                    </Text>
                  </View>
                  <View className="insights-renewal-right">
                    <Text className="insights-renewal-price">
                      {formatCurrency(s.price)}
                    </Text>
                    <Text
                      className={
                        daysUntilRenewal <= 3
                          ? "insights-renewal-days-urgent"
                          : "insights-renewal-days"
                      }
                    >
                      {daysUntilRenewal <= 0
                        ? "Today"
                        : `${daysUntilRenewal}d`}
                    </Text>
                  </View>
                </View>
              );
            })
          ) : (
            <Text className="insights-empty">No upcoming renewals.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Insights;
