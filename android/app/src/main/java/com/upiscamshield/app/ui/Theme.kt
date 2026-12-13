package com.upiscamshield.app.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val BeigeBase = Color(0xFFF8F0E6)
val BeigeWarm = Color(0xFFF2E6D8)
val CardSurface = Color(0xFFFFFDF9)
val CardBorder = Color(0xFFE2D5C5)
val CrimsonDeep = Color(0xFF3B0A0E)
val CrimsonPrimary = Color(0xFFBA1A1A)
val CrimsonRed = Color(0xFFDC2626)
val CrimsonContainer = Color(0xFFFFDAD6)
val OnCrimsonContainer = Color(0xFF410002)
val TextPrimary = Color(0xFF1E1B15)
val TextMuted = Color(0xFF4A463F)
val SafeEmerald = Color(0xFF065F46)
val SafeContainer = Color(0xFFD1FAE5)
val WarnAmber = Color(0xFF92400E)
val WarnContainer = Color(0xFFFEF3C7)
val DangerRed = Color(0xFFBA1A1A)

private val StitchLightColors = lightColorScheme(
    primary = CrimsonPrimary,
    secondary = Color(0xFF9A3412),
    background = BeigeBase,
    surface = CardSurface,
    onPrimary = Color.White,
    onBackground = TextPrimary,
    onSurface = TextPrimary,
    outline = Color(0xFF7C766E)
)

@Composable
fun UPIScamShieldTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = StitchLightColors,
        content = content
    )
}
