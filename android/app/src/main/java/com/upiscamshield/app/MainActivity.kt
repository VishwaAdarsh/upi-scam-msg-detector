package com.upiscamshield.app

import android.Manifest
import android.content.ComponentName
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import com.upiscamshield.app.core.LocalPreFilter
import com.upiscamshield.app.data.AppPrefs
import com.upiscamshield.app.network.AnalysisResult
import com.upiscamshield.app.network.AnalyzerApiClient
import com.upiscamshield.app.service.ScamAlertNotifier
import com.upiscamshield.app.service.ScamNotificationListenerService
import com.upiscamshield.app.ui.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        ScamAlertNotifier.ensureChannel(this)

        setContent {
            UPIScamShieldTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = BeigeBase
                ) {
                    MainScreen()
                }
            }
        }
    }

    companion object {
        const val EXTRA_OPEN_ALERT = "extra_open_alert"
    }
}

private fun isNotificationListenerEnabled(context: android.content.Context): Boolean {
    val flat = Settings.Secure.getString(
        context.contentResolver,
        "enabled_notification_listeners"
    ) ?: return false
    val cn = ComponentName(context, ScamNotificationListenerService::class.java)
    return flat.contains(cn.flattenToString())
}

@Composable
fun MainScreen() {
    val context = LocalContext.current
    val prefs = remember { AppPrefs(context) }
    val scope = rememberCoroutineScope()

    var autoScanEnabled by remember { mutableStateOf(prefs.autoScanEnabled) }
    var language by remember { mutableStateOf(prefs.language) }
    var backendUrl by remember { mutableStateOf(prefs.backendUrl) }
    var listenerGranted by remember { mutableStateOf(isNotificationListenerEnabled(context)) }

    var inputText by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var currentResult by remember {
        mutableStateOf(
            prefs.lastAlertJson?.let { runCatching { AnalyzerApiClient.parseAnalysisJson(it) }.getOrNull() }
        )
    }

    val notifPermLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { }

    LaunchedEffect(Unit) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                notifPermLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
        listenerGranted = isNotificationListenerEnabled(context)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
    ) {
        // Stitch Crimson Top Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.horizontalGradient(
                        colors = listOf(CrimsonDeep, CrimsonDeep, CrimsonPrimary)
                    )
                )
                .padding(horizontal = 16.dp, vertical = 14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "UPI Scam Shield",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = BeigeBase
                )
                Text(
                    text = "Think Before You Tap",
                    fontSize = 11.sp,
                    color = BeigeBase.copy(alpha = 0.85f)
                )
            }

            Surface(
                color = BeigeBase,
                shape = RoundedCornerShape(999.dp)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(8.dp)
                            .background(
                                if (listenerGranted && autoScanEnabled) SafeEmerald else WarnAmber,
                                CircleShape
                            )
                    )
                    Text(
                        text = if (listenerGranted && autoScanEnabled) "Protected" else "Setup Needed",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = if (listenerGranted && autoScanEnabled) SafeEmerald else WarnAmber
                    )
                }
            }
        }

        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Auto-Scan Toggle Card
            Card(
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, CardBorder),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Auto-Scan Notifications",
                                fontWeight = FontWeight.SemiBold,
                                color = TextPrimary
                            )
                            Text(
                                text = if (listenerGranted) "Notification Access: Enabled" else "Notification Access: Required",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Medium,
                                color = if (listenerGranted) SafeEmerald else WarnAmber
                            )
                        }
                        Switch(
                            checked = autoScanEnabled,
                            onCheckedChange = {
                                autoScanEnabled = it
                                prefs.autoScanEnabled = it
                            }
                        )
                    }

                    Text(
                        text = "Privacy note: Messages are screened on-device. OTPs, UPI PINs, and personal chats are never stored or shared.",
                        fontSize = 12.sp,
                        color = TextMuted
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                context.startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
                            }
                        ) {
                            Text(if (listenerGranted) "Notification Settings" else "Enable Auto-Scan Access")
                        }
                        OutlinedButton(
                            onClick = { listenerGranted = isNotificationListenerEnabled(context) }
                        ) {
                            Text("Refresh")
                        }
                    }
                }
            }

            // Language & Backend Configuration
            Card(
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, CardBorder),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "Alert Language",
                        fontWeight = FontWeight.SemiBold,
                        color = TextPrimary
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("en" to "English", "hi" to "हिंदी", "mr" to "मराठी").forEach { (code, label) ->
                            FilterChip(
                                selected = language == code,
                                onClick = {
                                    language = code
                                    prefs.language = code
                                },
                                label = { Text(label) }
                            )
                        }
                    }

                    OutlinedTextField(
                        value = backendUrl,
                        onValueChange = {
                            backendUrl = it
                            prefs.backendUrl = it
                        },
                        label = { Text("Backend API URL") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            // Quick Test Message Box
            Card(
                colors = CardDefaults.cardColors(containerColor = CardSurface),
                border = BorderStroke(1.dp, CardBorder),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "Quick Test Message",
                        fontWeight = FontWeight.SemiBold,
                        color = TextPrimary
                    )
                    OutlinedTextField(
                        value = inputText,
                        onValueChange = { inputText = it },
                        placeholder = { Text("Paste a suspicious SMS or WhatsApp text...") },
                        minLines = 3,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf(
                            "Collect Request" to "Approve this Rs. 5,000 collect request and enter your UPI PIN to receive cashback.",
                            "Fake KYC" to "Your UPI account will be blocked within 24 hours. Update KYC immediately at http://bit.ly/kyc-verify",
                            "Fake Support" to "Your UPI payment failed. Call customer care 9876543210 and share OTP for refund.",
                            "Prize / Lottery" to "You won Rs. 25,000 lottery! Pay Rs. 99 fee to claim your reward today.",
                            "Job / Task" to "Part-time job work from home: earn Rs. 3,000 daily. Deposit Rs. 1,000 to unlock tasks.",
                            "Bill Threat" to "FINAL NOTICE: Electricity will be disconnected tonight. Pay at http://electricity-pay.xyz"
                        ).forEach { (chipLabel, sampleMsg) ->
                            FilterChip(
                                selected = inputText == sampleMsg,
                                onClick = { inputText = sampleMsg },
                                label = { Text(chipLabel, fontSize = 11.sp) }
                            )
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(
                            onClick = {
                                inputText = "Your UPI account will be blocked within 24 hours. Update KYC immediately at http://bit.ly/kyc-verify"
                            }
                        ) {
                            Text("Sample Scam")
                        }
                        Button(
                            enabled = inputText.isNotBlank() && !isLoading,
                            onClick = {
                                scope.launch {
                                    isLoading = true
                                    errorMessage = null
                                    val masked = LocalPreFilter.maskSensitiveData(inputText.trim())
                                    val res = withContext(Dispatchers.IO) {
                                        AnalyzerApiClient.analyze(backendUrl, masked, language)
                                    }
                                    res.onSuccess { analysis ->
                                        currentResult = analysis
                                        if (analysis.verdict == "scam" || analysis.verdict == "suspicious") {
                                            prefs.lastAlertJson = analysis.rawJson
                                            ScamAlertNotifier.showScamAlert(context, analysis)
                                        }
                                    }.onFailure { err ->
                                        errorMessage = err.message ?: "Connection failed"
                                    }
                                    isLoading = false
                                }
                            }
                        ) {
                            Text(if (isLoading) "Analyzing..." else "Analyze Message")
                        }
                    }

                    if (errorMessage != null) {
                        Text(
                            text = errorMessage ?: "",
                            color = DangerRed,
                            fontSize = 13.sp
                        )
                    }
                }
            }

            // Result / Latest Alert Card with smooth entrance
            AnimatedVisibility(
                visible = currentResult != null,
                enter = fadeIn(tween(220)) + expandVertically(tween(220))
            ) {
                currentResult?.let { result ->
                    ResultCard(result = result, onDial1930 = {
                        context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:1930")))
                    }, onOpenPortal = {
                        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://cybercrime.gov.in/")))
                    })
                }
            }
        }
    }
}

@Composable
fun ResultCard(
    result: AnalysisResult,
    onDial1930: () -> Unit,
    onOpenPortal: () -> Unit
) {
    val accent = when (result.verdict) {
        "scam" -> DangerRed
        "suspicious" -> WarnAmber
        else -> SafeEmerald
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = CardSurface),
        border = BorderStroke(1.dp, accent),
        shape = RoundedCornerShape(16.dp)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    color = when (result.verdict) {
                        "scam" -> CrimsonContainer
                        "suspicious" -> WarnContainer
                        else -> SafeContainer
                    },
                    shape = RoundedCornerShape(999.dp)
                ) {
                    Text(
                        text = "${result.verdict.uppercase()} (${result.risk.uppercase()})",
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = accent
                    )
                }
                Text(
                    text = result.analysisSource,
                    fontSize = 11.sp,
                    color = TextMuted
                )
            }

            RiskGaugeSection(result = result)

            if (result.redFlags.isNotEmpty()) {
                Text("Warning Indicators", fontWeight = FontWeight.SemiBold, color = TextPrimary)
                result.redFlags.forEach { flag ->
                    Text("• $flag", fontSize = 13.sp, color = TextPrimary)
                }
            }

            if (result.explanation.isNotEmpty()) {
                Text("Explanation", fontWeight = FontWeight.SemiBold, color = TextPrimary)
                result.explanation.forEach { exp ->
                    Text("• $exp", fontSize = 13.sp, color = TextMuted)
                }
            }

            if (result.nextSteps.isNotEmpty()) {
                Text("Recommended Next Steps", fontWeight = FontWeight.SemiBold, color = TextPrimary)
                result.nextSteps.forEach { step ->
                    Text("• $step", fontSize = 13.sp, color = TextPrimary)
                }
            }

            Text(
                text = result.disclaimer,
                fontSize = 11.sp,
                color = TextMuted
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(onClick = onDial1930) {
                    Text("Call 1930")
                }
                OutlinedButton(onClick = onOpenPortal) {
                    Text("cybercrime.gov.in")
                }
            }
        }
    }
}

@Composable
fun RiskGaugeSection(result: AnalysisResult) {
    val activeSegments = when (result.risk) {
        "high" -> 3
        "medium" -> 2
        else -> 1
    }
    val ruleSet = result.matchedRules.toSet()
    val signals = listOf(
        "Payment / Prize / Job" to (
            ruleSet.contains("COLLECT_PIN_TO_RECEIVE") ||
                ruleSet.contains("ADVANCE_FEE_PAYMENT") ||
                ruleSet.contains("PRIZE_OR_REWARD_CLAIM") ||
                ruleSet.contains("FAKE_JOB_OR_TASK_OFFER")
            ),
        "PIN / OTP / Support" to (
            ruleSet.contains("CREDENTIAL_HARVESTING_REQUEST") ||
                ruleSet.contains("UNVERIFIED_SUPPORT_NUMBER")
            ),
        "Suspicious Link" to ruleSet.contains("SUSPICIOUS_LINK_WITH_URGENCY"),
        "Urgency / Threat" to (
            ruleSet.contains("ACCOUNT_BLOCK_THREAT") ||
                ruleSet.contains("URGENT_KYC_UPDATE") ||
                ruleSet.contains("BILL_DISCONNECTION_THREAT") ||
                ruleSet.contains("GENERIC_URGENCY_PRESSURE")
            ),
        "ML Pattern Check" to (result.analysisSource == "rules+ml" || result.analysisSource == "hybrid")
    )

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(BeigeWarm, RoundedCornerShape(12.dp))
            .padding(12.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Text("Risk Level Indicator", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = TextMuted)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            val seg1Color by animateColorAsState(if (activeSegments >= 1) SafeEmerald else CardBorder, tween(250), label = "seg1")
            val seg2Color by animateColorAsState(if (activeSegments >= 2) WarnAmber else CardBorder, tween(300), label = "seg2")
            val seg3Color by animateColorAsState(if (activeSegments >= 3) DangerRed else CardBorder, tween(350), label = "seg3")
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(8.dp)
                    .background(seg1Color, RoundedCornerShape(4.dp))
            )
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(8.dp)
                    .background(seg2Color, RoundedCornerShape(4.dp))
            )
            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(8.dp)
                    .background(seg3Color, RoundedCornerShape(4.dp))
            )
        }
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text("Low", fontSize = 11.sp, color = if (result.risk == "low") SafeEmerald else TextMuted)
            Text("Medium", fontSize = 11.sp, color = if (result.risk == "medium") WarnAmber else TextMuted)
            Text("High", fontSize = 11.sp, color = if (result.risk == "high") DangerRed else TextMuted)
        }

        Spacer(modifier = Modifier.height(2.dp))
        Text("Detected Signal Breakdown", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = TextMuted)
        signals.forEach { (label, hit) ->
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(label, fontSize = 11.sp, color = TextPrimary)
                    Text(
                        if (hit) "Detected" else "—",
                        fontSize = 11.sp,
                        fontWeight = if (hit) FontWeight.SemiBold else FontWeight.Normal,
                        color = if (hit) CrimsonPrimary else TextMuted
                    )
                }
                val barProgress by animateFloatAsState(
                    targetValue = if (hit) 1f else 0f,
                    animationSpec = tween(durationMillis = 420),
                    label = label
                )
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(5.dp)
                        .background(CardBorder, RoundedCornerShape(3.dp))
                ) {
                    if (barProgress > 0f) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(barProgress)
                                .height(5.dp)
                                .background(CrimsonPrimary, RoundedCornerShape(3.dp))
                        )
                    }
                }
            }
        }
    }
}
