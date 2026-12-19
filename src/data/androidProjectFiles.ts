import type {AndroidSourceFile} from '../types/chat';

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    path: 'app/src/main/java/ir/eli/chat/MainActivity.kt',
    name: 'MainActivity.kt',
    language: 'kotlin',
    description: 'نقطه ورود اپلیکیشن الی و تنظیم تم گرم و راست‌به‌چپ فارسی',
    content: `package ir.eli.chat

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import ir.eli.chat.ui.ChatScreen
import ir.eli.chat.ui.theme.EliTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            EliTheme {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    ChatScreen()
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/ir/eli/chat/ui/ChatScreen.kt',
    name: 'ChatScreen.kt',
    language: 'kotlin',
    description: 'صفحه چت با منوی کشویی ذخیره/حذف گفتگوها، حباب‌های پیام و ورودی پایین صفحه',
    content: `package ir.eli.chat.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.automirrored.rounded.CallSplit
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.AddComment
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.ExpandLess
import androidx.compose.material.icons.rounded.ExpandMore
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.MedicalServices
import androidx.compose.material.icons.rounded.Menu
import androidx.compose.material.icons.rounded.Psychology
import androidx.compose.material.icons.rounded.School
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material.icons.rounded.VolunteerActivism
import androidx.compose.material.icons.rounded.WbSunny
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import ir.eli.chat.ui.theme.*
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChatScreen(
    viewModel: ChatViewModel = viewModel()
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    var inputText by remember { mutableStateOf("") }
    val listState = rememberLazyListState()
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()

    var lastScrolledSessionId by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(
        uiState.hasEntered,
        uiState.activeSessionId,
        uiState.messages.size,
        uiState.messages.lastOrNull()?.text?.length,
        uiState.isStreaming
    ) {
        if (!uiState.hasEntered || uiState.messages.isEmpty()) {
            lastScrolledSessionId = null
            return@LaunchedEffect
        }
        val switchedSession = lastScrolledSessionId != uiState.activeSessionId
        if (switchedSession || uiState.isStreaming) {
            listState.scrollToItem(uiState.messages.lastIndex)
            lastScrolledSessionId = uiState.activeSessionId
        } else {
            listState.animateScrollToItem(uiState.messages.lastIndex)
        }
    }

    EliTheme(darkTheme = uiState.isDarkTheme) {
        val colorScheme = MaterialTheme.colorScheme
        val inkColor = colorScheme.onBackground
        val taupeColor = if (uiState.isDarkTheme) DarkWarmTaupe else WarmTaupe
        val sandColor = colorScheme.secondary
        val borderColor = colorScheme.outline

        AnimatedContent(
            targetState = uiState.hasEntered,
            transitionSpec = {
                (fadeIn(tween(420, easing = FastOutSlowInEasing)) +
                    scaleIn(initialScale = 0.97f, animationSpec = tween(420)))
                    .togetherWith(fadeOut(tween(320)))
            },
            label = "welcome_to_chat"
        ) { hasEntered ->
            if (!hasEntered) {
                CinematicWelcomeScreen(
                    selectedPersona = uiState.selectedPersona,
                    onEnter = { chosenPersona ->
                        viewModel.enterApp(chosenPersona)
                    }
                )
            } else {
                ModalNavigationDrawer(
                    modifier = if (uiState.branchStatus != null) Modifier.blur(8.dp) else Modifier,
                    drawerState = drawerState,
                    drawerContent = {
                        ModalDrawerSheet(
                            drawerContainerColor = colorScheme.background,
                            modifier = Modifier.width(316.dp)
                        ) {
                            SavedChatsDrawerContent(
                                sessions = uiState.savedSessions,
                                activeSessionId = uiState.activeSessionId,
                                customPersonas = uiState.customPersonas,
                                activeCustomPersonaId = uiState.activeCustomPersonaId,
                                memories = uiState.memories,
                                isDarkTheme = uiState.isDarkTheme,
                                onNewChat = {
                                    viewModel.startNewChat()
                                    scope.launch { drawerState.close() }
                                },
                                onSelectSession = { sessionId ->
                                    viewModel.selectSession(sessionId)
                                    scope.launch { drawerState.close() }
                                },
                                onDeleteSession = { sessionId ->
                                    viewModel.deleteSession(sessionId)
                                },
                                onCreateCustomPersona = { name, prompt ->
                                    viewModel.createCustomPersona(name, prompt)
                                },
                                onSelectCustomPersona = { customId ->
                                    viewModel.selectCustomPersona(customId)
                                    scope.launch { drawerState.close() }
                                },
                                onDeleteCustomPersona = { customId ->
                                    viewModel.deleteCustomPersona(customId)
                                },
                                onAddMemory = { memoryText ->
                                    viewModel.addMemory(memoryText)
                                },
                                onDeleteMemory = { memoryId ->
                                    viewModel.deleteMemory(memoryId)
                                },
                                onToggleTheme = { dark ->
                                    viewModel.setDarkTheme(dark)
                                }
                            )
                        }
                    }
                ) {
                    Scaffold(
                        containerColor = colorScheme.background,
                        topBar = {
                            TopAppBar(
                                colors = TopAppBarDefaults.topAppBarColors(
                                    containerColor = colorScheme.background.copy(alpha = 0.92f),
                                    titleContentColor = inkColor
                                ),
                                navigationIcon = {
                                    IconButton(onClick = { scope.launch { drawerState.open() } }) {
                                        Icon(
                                            imageVector = Icons.Rounded.Menu,
                                            contentDescription = "منوی چت‌ها و تنظیمات",
                                            tint = inkColor
                                        )
                                    }
                                },
                                title = {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(36.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(colorScheme.primary),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = "ا",
                                                color = Color.White,
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 18.sp
                                            )
                                        }
                                        Column {
                                            Text(
                                                text = "الی",
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 18.sp,
                                                color = inkColor
                                            )
                                            Text(
                                                text = "همراه هوش مصنوعی فارسی‌زبان",
                                                color = taupeColor,
                                                fontSize = 11.sp
                                            )
                                        }
                                    }
                                },
                                actions = {
                                    IconButton(onClick = { viewModel.startNewChat() }) {
                                        Icon(
                                            imageVector = Icons.Rounded.AddComment,
                                            contentDescription = "گفتگوی جدید",
                                            tint = inkColor
                                        )
                                    }
                                }
                            )
                        },
                        bottomBar = {
                            ChatInputBar(
                                value = inputText,
                                onValueChange = { inputText = it },
                                isStreaming = uiState.isStreaming,
                                isDarkTheme = uiState.isDarkTheme,
                                onSend = {
                                    val trimmed = inputText.trim()
                                    if (trimmed.isNotEmpty()) {
                                        viewModel.sendMessage(trimmed)
                                        inputText = ""
                                    }
                                },
                                onStop = { viewModel.stopStreaming() }
                            )
                        }
                    ) { innerPadding ->
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(innerPadding)
                        ) {
                            HorizontalDivider(color = borderColor, thickness = 1.dp)

                            PersonaSelectorBox(
                                selectedPersona = uiState.selectedPersona,
                                customPersonas = uiState.customPersonas,
                                activeCustomPersonaId = uiState.activeCustomPersonaId,
                                enabled = !uiState.isStreaming,
                                isDarkTheme = uiState.isDarkTheme,
                                onSelectBuiltIn = { viewModel.selectPersona(it) },
                                onSelectCustom = { viewModel.selectCustomPersona(it) }
                            )

                            HorizontalDivider(color = borderColor, thickness = 1.dp)

                            if (uiState.messages.isEmpty()) {
                                val activeCustom = uiState.customPersonas.find { it.id == uiState.activeCustomPersonaId }
                                WelcomeEmptyState(
                                    persona = uiState.selectedPersona,
                                    customPersona = activeCustom,
                                    isDarkTheme = uiState.isDarkTheme
                                )
                            } else {
                                LazyColumn(
                                    state = listState,
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(horizontal = 16.dp),
                                    contentPadding = PaddingValues(vertical = 14.dp),
                                    verticalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    items(
                                        items = uiState.messages,
                                        key = { it.id }
                                    ) { message ->
                                        MessageBubbleItem(
                                            message = message,
                                            canInteract = !uiState.isStreaming,
                                            isDarkTheme = uiState.isDarkTheme,
                                            onEdit = { newText ->
                                                viewModel.editUserMessage(message.id, newText)
                                            },
                                            onBranch = {
                                                viewModel.branchAtMessage(message.id)
                                            }
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        uiState.branchStatus?.let { branchStatus ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(inkColor.copy(alpha = 0.45f))
                    .clickable(enabled = false) {},
                contentAlignment = Alignment.Center
            ) {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = colorScheme.surface,
                    border = androidx.compose.foundation.BorderStroke(1.dp, borderColor),
                    shadowElevation = 12.dp,
                    modifier = Modifier
                        .padding(24.dp)
                        .widthIn(max = 300.dp)
                        .fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(20.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (branchStatus.isDone) colorScheme.primary else sandColor),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = if (branchStatus.isDone) Icons.Rounded.Check else Icons.AutoMirrored.Rounded.CallSplit,
                                contentDescription = null,
                                tint = if (branchStatus.isDone) Color.White else colorScheme.primary
                            )
                        }

                        Text(
                            text = if (branchStatus.isDone) "شاخه شما ایجاد شد ✨" else "در حال شاخه‌سازی...",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = inkColor,
                            textAlign = TextAlign.Center
                        )

                        Text(
                            text = if (branchStatus.isDone) {
                                "گفتگوی جدید آماده ادامه دادنِ مسیرته 🌿"
                            } else {
                                "دارم یه شاخه تازه از این گفتگو می‌سازم"
                            },
                            fontSize = 12.sp,
                            color = taupeColor,
                            textAlign = TextAlign.Center
                        )

                        LinearProgressIndicator(
                            progress = { branchStatus.progress },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(8.dp)
                                .clip(CircleShape),
                            color = colorScheme.primary,
                            trackColor = sandColor
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SavedChatsDrawerContent(
    sessions: List<SavedChatSessionUi>,
    activeSessionId: String,
    customPersonas: List<CustomPersonaUi>,
    activeCustomPersonaId: String?,
    memories: List<MemoryItemUi>,
    isDarkTheme: Boolean,
    onNewChat: () -> Unit,
    onSelectSession: (String) -> Unit,
    onDeleteSession: (String) -> Unit,
    onCreateCustomPersona: (String, String) -> Unit,
    onSelectCustomPersona: (String) -> Unit,
    onDeleteCustomPersona: (String) -> Unit,
    onAddMemory: (String) -> Unit,
    onDeleteMemory: (String) -> Unit,
    onToggleTheme: (Boolean) -> Unit
) {
    val colorScheme = MaterialTheme.colorScheme
    val inkColor = colorScheme.onBackground
    val taupeColor = if (isDarkTheme) DarkWarmTaupe else WarmTaupe
    val sandColor = colorScheme.secondary
    val borderColor = colorScheme.outline

    var showSettings by remember { mutableStateOf(false) }
    var showCustomBuilder by remember { mutableStateOf(false) }
    var showMemorySection by remember { mutableStateOf(false) }
    var customName by remember { mutableStateOf("") }
    var customPrompt by remember { mutableStateOf("") }
    var memoryDraft by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // تنظیمات در بالا گوشه منوی سه‌خطی که با کلیک باز می‌شود
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = if (showSettings) colorScheme.primary.copy(alpha = 0.14f) else colorScheme.surface,
                border = androidx.compose.foundation.BorderStroke(
                    1.dp,
                    if (showSettings) colorScheme.primary else borderColor
                ),
                modifier = Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .clickable { showSettings = !showSettings }
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Tune,
                        contentDescription = null,
                        tint = colorScheme.primary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = "تنظیمات",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = inkColor
                    )
                }
            }

            Text(
                text = "منوی الی",
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold,
                color = inkColor
            )
        }

        if (showSettings) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(colorScheme.surface)
                    .border(1.dp, borderColor, RoundedCornerShape(14.dp))
                    .padding(12.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    text = "تم نمایش",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = inkColor
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(sandColor)
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = if (!isDarkTheme) colorScheme.surface else Color.Transparent,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .clickable { onToggleTheme(false) }
                    ) {
                        Row(
                            modifier = Modifier.padding(vertical = 8.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.LightMode,
                                contentDescription = null,
                                tint = if (!isDarkTheme) colorScheme.primary else taupeColor,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "روز",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (!isDarkTheme) inkColor else taupeColor
                            )
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = if (isDarkTheme) colorScheme.surface else Color.Transparent,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .clickable { onToggleTheme(true) }
                    ) {
                        Row(
                            modifier = Modifier.padding(vertical = 8.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.DarkMode,
                                contentDescription = null,
                                tint = if (isDarkTheme) colorScheme.primary else taupeColor,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "شب",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = if (isDarkTheme) inkColor else taupeColor
                            )
                        }
                    }
                }
            }
        } else {
            Button(
                onClick = onNewChat,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = colorScheme.primary)
            ) {
                Icon(Icons.Rounded.AddComment, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("گفتگوی جدید", color = Color.White)
            }

            // بخش افزودن حافظه
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(colorScheme.surface)
                        .border(1.dp, borderColor, RoundedCornerShape(12.dp))
                        .clickable { showMemorySection = !showMemorySection }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Psychology,
                            contentDescription = null,
                            tint = colorScheme.primary,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = "افزودن حافظه",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = inkColor
                        )
                    }
                    Icon(
                        imageVector = if (showMemorySection) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
                        contentDescription = null,
                        tint = taupeColor
                    )
                }

                Text(
                    text = "زیاد کردن خاطره ممکنه سرعت مدل رو بیاره پایین",
                    fontSize = 10.sp,
                    color = taupeColor,
                    modifier = Modifier.padding(horizontal = 4.dp)
                )

                AnimatedVisibility(visible = showMemorySection) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(colorScheme.surface)
                            .border(1.dp, borderColor, RoundedCornerShape(14.dp))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = memoryDraft,
                            onValueChange = { memoryDraft = it },
                            placeholder = { Text("مثلاً: اسمم رضاست و برنامه‌نویسم...", fontSize = 12.sp) },
                            minLines = 2,
                            maxLines = 4,
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp)
                        )
                        Button(
                            onClick = {
                                if (memoryDraft.isNotBlank()) {
                                    onAddMemory(memoryDraft.trim())
                                    memoryDraft = ""
                                }
                            },
                            enabled = memoryDraft.isNotBlank(),
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = colorScheme.primary)
                        ) {
                            Text("ذخیره در حافظه", color = Color.White, fontSize = 12.sp)
                        }
                        memories.forEach { memory ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(colorScheme.background)
                                    .border(1.dp, borderColor, RoundedCornerShape(10.dp))
                                    .padding(horizontal = 10.dp, vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = memory.text,
                                    fontSize = 11.sp,
                                    color = inkColor,
                                    modifier = Modifier.weight(1f)
                                )
                                IconButton(
                                    onClick = { onDeleteMemory(memory.id) },
                                    modifier = Modifier.size(28.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.DeleteOutline,
                                        contentDescription = "حذف حافظه",
                                        tint = taupeColor,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }

            HorizontalDivider(color = borderColor, thickness = 1.dp)

            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(colorScheme.surface)
                        .border(1.dp, borderColor, RoundedCornerShape(12.dp))
                        .clickable { showCustomBuilder = !showCustomBuilder }
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.AutoAwesome,
                            contentDescription = null,
                            tint = colorScheme.primary,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = "هوش مصنوعی دلخواهت رو بساز",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = inkColor
                        )
                    }
                    Icon(
                        imageVector = if (showCustomBuilder) Icons.Rounded.ExpandLess else Icons.Rounded.ExpandMore,
                        contentDescription = null,
                        tint = taupeColor
                    )
                }

                AnimatedVisibility(visible = showCustomBuilder) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .background(colorScheme.surface)
                            .border(1.dp, borderColor, RoundedCornerShape(14.dp))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = customName,
                            onValueChange = { customName = it },
                            placeholder = { Text("نام هوش مصنوعی (مثلاً مربی باشگاه)", fontSize = 12.sp) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp)
                        )
                        OutlinedTextField(
                            value = customPrompt,
                            onValueChange = { customPrompt = it },
                            placeholder = { Text("دستورالعمل و لحن دلخواه...", fontSize = 12.sp) },
                            minLines = 3,
                            maxLines = 5,
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp)
                        )
                        Button(
                            onClick = {
                                if (customName.isNotBlank() && customPrompt.isNotBlank()) {
                                    onCreateCustomPersona(customName.trim(), customPrompt.trim())
                                    customName = ""
                                    customPrompt = ""
                                    showCustomBuilder = false
                                }
                            },
                            enabled = customName.isNotBlank() && customPrompt.isNotBlank(),
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = colorScheme.primary)
                        ) {
                            Text("ساخت و فعال‌سازی", color = Color.White, fontSize = 13.sp)
                        }
                    }
                }

                customPersonas.forEach { custom ->
                    val isSelected = custom.id == activeCustomPersonaId
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (isSelected) colorScheme.primary.copy(alpha = 0.14f) else colorScheme.surface)
                            .border(
                                1.dp,
                                if (isSelected) colorScheme.primary else borderColor,
                                RoundedCornerShape(12.dp)
                            )
                            .clickable { onSelectCustomPersona(custom.id) }
                            .padding(horizontal = 10.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.AutoAwesome,
                            contentDescription = null,
                            tint = colorScheme.primary,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = custom.name,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            color = inkColor,
                            modifier = Modifier.weight(1f),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        IconButton(
                            onClick = { onDeleteCustomPersona(custom.id) },
                            modifier = Modifier.size(28.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.DeleteOutline,
                                contentDescription = "حذف هوش مصنوعی سفارشی",
                                tint = taupeColor,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                }
            }

            HorizontalDivider(color = borderColor, thickness = 1.dp)

            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "چت‌های اخیر",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = taupeColor
                )
                if (sessions.isEmpty()) {
                    Text(
                        text = "هنوز گفتگویی ذخیره نشده است.",
                        fontSize = 12.sp,
                        color = taupeColor
                    )
                } else {
                    sessions.forEach { session ->
                        val isSelected = session.id == activeSessionId
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isSelected) sandColor else colorScheme.surface)
                                .border(1.dp, if (isSelected) borderColor else Color.Transparent, RoundedCornerShape(12.dp))
                                .clickable { onSelectSession(session.id) }
                                .padding(horizontal = 12.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = session.title,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = inkColor,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = "\${session.messages.size} پیام",
                                    fontSize = 11.sp,
                                    color = taupeColor
                                )
                            }
                            IconButton(onClick = { onDeleteSession(session.id) }) {
                                Icon(
                                    imageVector = Icons.Rounded.DeleteOutline,
                                    contentDescription = "حذف گفتگو",
                                    tint = taupeColor
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun personaIcon(persona: EliPersona): ImageVector = when (persona) {
    EliPersona.NORMAL -> Icons.Rounded.WbSunny
    EliPersona.PSYCHOLOGIST -> Icons.Rounded.Psychology
    EliPersona.DOCTOR -> Icons.Rounded.MedicalServices
    EliPersona.AFFECTIONATE -> Icons.Rounded.Favorite
    EliPersona.COMFORT -> Icons.Rounded.VolunteerActivism
    EliPersona.TEACHER -> Icons.Rounded.School
}

private fun personaTint(persona: EliPersona): Pair<Color, Color> = when (persona) {
    EliPersona.NORMAL -> Color(0xFFFDF1E8) to Color(0xFFB85028)
    EliPersona.PSYCHOLOGIST -> Color(0xFFEEF4F8) to Color(0xFF2B6287)
    EliPersona.DOCTOR -> Color(0xFFECF6F1) to Color(0xFF246E4B)
    EliPersona.AFFECTIONATE -> Color(0xFFFCEEF0) to Color(0xFFB3324C)
    EliPersona.COMFORT -> Color(0xFFF4F1F8) to Color(0xFF62488A)
    EliPersona.TEACHER -> Color(0xFFFBF4E6) to Color(0xFF9B6516)
}

@Composable
private fun CinematicWelcomeScreen(
    selectedPersona: EliPersona,
    onEnter: (EliPersona) -> Unit
) {
    var appeared by remember { mutableStateOf(false) }
    var currentChoice by remember { mutableStateOf(selectedPersona) }
    var hasHighlightedModel by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        appeared = true
    }

    val entryAlpha by animateFloatAsState(
        targetValue = if (appeared) 1f else 0f,
        animationSpec = tween(durationMillis = 700, easing = FastOutSlowInEasing),
        label = "cinema_alpha"
    )
    val entryScale by animateFloatAsState(
        targetValue = if (appeared) 1f else 0.94f,
        animationSpec = tween(durationMillis = 700, easing = FastOutSlowInEasing),
        label = "cinema_scale"
    )

    val neonTransition = rememberInfiniteTransition(label = "neon_cta")
    val neonGlowAlpha by neonTransition.animateFloat(
        initialValue = 0.45f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "neon_alpha"
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(Color(0xFF14100E), Color(0xFF221A15), Color(0xFF14100E))
                )
            )
            .systemBarsPadding()
            .padding(horizontal = 24.dp, vertical = 20.dp)
            .graphicsLayer {
                alpha = entryAlpha
                scaleX = entryScale
                scaleY = entryScale
            }
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.SpaceBetween,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "الی",
                    color = Color(0xFFF6F1EA),
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "هم‌صحبت هوشمند فارسی",
                    color = Color(0xFFB8ACA0),
                    fontSize = 12.sp
                )
            }

            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier.fillMaxWidth()
            ) {
                Box(
                    modifier = Modifier
                        .size(72.dp)
                        .clip(RoundedCornerShape(22.dp))
                        .background(
                            Brush.linearGradient(
                                colors = listOf(Color(0xFFD4693F), Color(0xFFA7421C))
                            )
                        )
                        .border(1.dp, Color(0xFFF6F1EA).copy(alpha = 0.22f), RoundedCornerShape(22.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "ا",
                        color = Color.White,
                        fontSize = 30.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Spacer(modifier = Modifier.height(18.dp))

                Text(
                    text = "سلام، من الی‌ام؛\nرفیق همیشه آماده‌ی گفتگوت",
                    color = Color(0xFFFAF6F0),
                    fontSize = 25.sp,
                    lineHeight = 35.sp,
                    fontWeight = FontWeight.ExtraBold,
                    textAlign = TextAlign.Center
                )

                Spacer(modifier = Modifier.height(10.dp))

                Text(
                    text = "اول یکی از مدل‌های زیر رو انتخاب کن، بعد روی دکمه شروع چت بزن.",
                    color = Color(0xFFBFB3A6),
                    fontSize = 13.sp,
                    lineHeight = 20.sp,
                    textAlign = TextAlign.Center
                )

                Spacer(modifier = Modifier.height(20.dp))

                val ctaModifier = if (hasHighlightedModel) {
                    Modifier
                        .shadow(
                            elevation = 20.dp,
                            shape = RoundedCornerShape(20.dp),
                            ambientColor = Color(0xFFFF8852),
                            spotColor = Color(0xFFFF8852)
                        )
                        .border(
                            width = 2.dp,
                            color = Color(0xFFFF9A68).copy(alpha = neonGlowAlpha),
                            shape = RoundedCornerShape(20.dp)
                        )
                } else {
                    Modifier
                }

                Button(
                    onClick = { onEnter(currentChoice) },
                    shape = RoundedCornerShape(20.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (hasHighlightedModel) Color(0xFFD96436) else WarmAmber
                    ),
                    contentPadding = PaddingValues(horizontal = 30.dp, vertical = 14.dp),
                    modifier = ctaModifier
                ) {
                    Text(
                        text = "شروع چت",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowForward,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                        tint = Color.White
                    )
                }

                Spacer(modifier = Modifier.height(22.dp))

                Column(
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    EliPersona.entries.chunked(2).forEach { pair ->
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            pair.forEach { persona ->
                                val isCardActive = hasHighlightedModel && currentChoice == persona
                                val (bg, fg) = personaTint(persona)
                                Surface(
                                    shape = RoundedCornerShape(16.dp),
                                    color = if (isCardActive) Color(0xFF33261E) else Color(0xFF231C17),
                                    border = androidx.compose.foundation.BorderStroke(
                                        width = if (isCardActive) 1.5.dp else 1.dp,
                                        color = if (isCardActive) Color(0xFFFF8852) else Color(0xFFF6F1EA).copy(alpha = 0.12f)
                                    ),
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(16.dp))
                                        .clickable {
                                            currentChoice = persona
                                            hasHighlightedModel = true
                                        }
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(30.dp)
                                                .clip(RoundedCornerShape(10.dp))
                                                .background(bg),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                imageVector = personaIcon(persona),
                                                contentDescription = null,
                                                tint = fg,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                        Text(
                                            text = persona.label,
                                            color = Color(0xFFF0E8DF),
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Text(
                text = "گفتگوها فقط روی دستگاه خودت ذخیره می‌شن",
                color = Color(0xFF7C7166),
                fontSize = 11.sp
            )
        }
    }
}

@Composable
private fun PersonaSelectorBox(
    selectedPersona: EliPersona,
    customPersonas: List<CustomPersonaUi>,
    activeCustomPersonaId: String?,
    enabled: Boolean,
    isDarkTheme: Boolean,
    onSelectBuiltIn: (EliPersona) -> Unit,
    onSelectCustom: (String) -> Unit
) {
    val colorScheme = MaterialTheme.colorScheme
    val inkColor = colorScheme.onBackground
    val taupeColor = if (isDarkTheme) DarkWarmTaupe else WarmTaupe
    val activeCustom = customPersonas.find { it.id == activeCustomPersonaId }

    var expanded by remember { mutableStateOf(false) }
    val (activeBg, activeFg) = if (activeCustom != null) {
        colorScheme.primary.copy(alpha = 0.16f) to colorScheme.primary
    } else {
        personaTint(selectedPersona)
    }

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(colorScheme.surface.copy(alpha = 0.85f))
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(
            text = "انتخاب مدل",
            fontSize = 12.sp,
            fontWeight = FontWeight.Medium,
            color = taupeColor
        )

        Box {
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = colorScheme.surface,
                border = androidx.compose.foundation.BorderStroke(1.dp, colorScheme.outline),
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .clickable(enabled = enabled) { expanded = true }
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.padding(start = 8.dp, end = 12.dp, top = 6.dp, bottom = 6.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(26.dp)
                            .clip(RoundedCornerShape(9.dp))
                            .background(activeBg),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = if (activeCustom != null) Icons.Rounded.AutoAwesome else personaIcon(selectedPersona),
                            contentDescription = null,
                            tint = activeFg,
                            modifier = Modifier.size(15.dp)
                        )
                    }
                    Text(
                        text = activeCustom?.name ?: selectedPersona.label,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = inkColor
                    )
                    Icon(
                        imageVector = Icons.Rounded.KeyboardArrowDown,
                        contentDescription = "باز کردن منوی مدل‌ها",
                        tint = taupeColor,
                        modifier = Modifier.size(16.dp)
                    )
                }
            }

            DropdownMenu(
                expanded = expanded,
                onDismissRequest = { expanded = false },
                containerColor = colorScheme.surface
            ) {
                EliPersona.entries.forEach { persona ->
                    val isSelected = activeCustom == null && persona == selectedPersona
                    val (bg, fg) = personaTint(persona)
                    DropdownMenuItem(
                        leadingIcon = {
                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(bg),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = personaIcon(persona),
                                    contentDescription = null,
                                    tint = fg,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        },
                        text = {
                            Column {
                                Text(
                                    text = persona.label,
                                    fontSize = 13.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.SemiBold,
                                    color = if (isSelected) colorScheme.primary else inkColor
                                )
                                Text(
                                    text = persona.shortDesc,
                                    fontSize = 10.sp,
                                    color = taupeColor
                                )
                            }
                        },
                        trailingIcon = if (isSelected) {
                            {
                                Icon(
                                    imageVector = Icons.Rounded.Check,
                                    contentDescription = null,
                                    tint = colorScheme.primary,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        } else null,
                        onClick = {
                            onSelectBuiltIn(persona)
                            expanded = false
                        }
                    )
                }

                if (customPersonas.isNotEmpty()) {
                    HorizontalDivider(color = colorScheme.outline)
                    customPersonas.forEach { custom ->
                        val isSelected = custom.id == activeCustomPersonaId
                        DropdownMenuItem(
                            leadingIcon = {
                                Box(
                                    modifier = Modifier
                                        .size(30.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(colorScheme.primary.copy(alpha = 0.16f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.AutoAwesome,
                                        contentDescription = null,
                                        tint = colorScheme.primary,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            },
                            text = {
                                Text(
                                    text = custom.name,
                                    fontSize = 13.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.SemiBold,
                                    color = if (isSelected) colorScheme.primary else inkColor
                                )
                            },
                            trailingIcon = if (isSelected) {
                                {
                                    Icon(
                                        imageVector = Icons.Rounded.Check,
                                        contentDescription = null,
                                        tint = colorScheme.primary,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            } else null,
                            onClick = {
                                onSelectCustom(custom.id)
                                expanded = false
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun WelcomeEmptyState(
    persona: EliPersona,
    customPersona: CustomPersonaUi?,
    isDarkTheme: Boolean
) {
    val colorScheme = MaterialTheme.colorScheme
    val taupeColor = if (isDarkTheme) DarkWarmTaupe else WarmTaupe
    val (bg, fg) = if (customPersona != null) {
        colorScheme.primary.copy(alpha = 0.16f) to colorScheme.primary
    } else {
        personaTint(persona)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(64.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(bg)
                .border(1.dp, colorScheme.outline, RoundedCornerShape(20.dp)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = if (customPersona != null) Icons.Rounded.AutoAwesome else personaIcon(persona),
                contentDescription = null,
                tint = fg,
                modifier = Modifier.size(30.dp)
            )
        }
        Spacer(modifier = Modifier.height(14.dp))
        Text(
            text = if (customPersona != null) "سلام، من \${customPersona.name} هستم ✨" else persona.greetingTitle,
            fontSize = 20.sp,
            fontWeight = FontWeight.Bold,
            color = colorScheme.onBackground,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = if (customPersona != null) {
                "هوش مصنوعی سفارشی خودت آماده‌ست؛ هر سوال یا درخواستی داری بفرست."
            } else {
                persona.greetingSubtitle
            },
            fontSize = 14.sp,
            color = taupeColor,
            textAlign = TextAlign.Center,
            lineHeight = 22.sp
        )
    }
}

@Composable
private fun MessageBubbleItem(
    message: ChatMessageUi,
    canInteract: Boolean,
    isDarkTheme: Boolean,
    onEdit: (String) -> Unit,
    onBranch: () -> Unit
) {
    val colorScheme = MaterialTheme.colorScheme
    val inkColor = colorScheme.onBackground
    val taupeColor = if (isDarkTheme) DarkWarmTaupe else WarmTaupe
    val isUser = message.isFromUser
    var isEditing by remember(message.id) { mutableStateOf(false) }
    var draftText by remember(message.id, message.text) { mutableStateOf(message.text) }

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = if (isUser) Alignment.Start else Alignment.End
    ) {
        val bubbleShape = if (isUser) {
            RoundedCornerShape(topStart = 4.dp, topEnd = 16.dp, bottomStart = 16.dp, bottomEnd = 16.dp)
        } else {
            RoundedCornerShape(topStart = 16.dp, topEnd = 4.dp, bottomStart = 16.dp, bottomEnd = 16.dp)
        }

        if (isUser && isEditing) {
            Column(
                modifier = Modifier
                    .widthIn(max = 310.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(colorScheme.surface)
                    .border(1.dp, colorScheme.primary, RoundedCornerShape(16.dp))
                    .padding(10.dp)
            ) {
                OutlinedTextField(
                    value = draftText,
                    onValueChange = { draftText = it },
                    modifier = Modifier.fillMaxWidth(),
                    maxLines = 4
                )
                Spacer(modifier = Modifier.height(6.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.End
                ) {
                    TextButton(onClick = {
                        isEditing = false
                        draftText = message.text
                    }) {
                        Text("لغو", color = taupeColor)
                    }
                    TextButton(
                        enabled = draftText.isNotBlank(),
                        onClick = {
                            isEditing = false
                            onEdit(draftText.trim())
                        }
                    ) {
                        Text("ذخیره و ارسال", color = colorScheme.primary)
                    }
                }
            }
        } else {
            Column(
                modifier = Modifier
                    .widthIn(max = 300.dp)
                    .clip(bubbleShape)
                    .background(if (isUser) colorScheme.primary else colorScheme.surface)
                    .then(
                        if (!isUser) Modifier.border(1.dp, colorScheme.outline, bubbleShape) else Modifier
                    )
                    .padding(horizontal = 13.dp, vertical = 9.dp)
            ) {
                val cleanText = remember(message.text) {
                    message.text
                        .replace(Regex("\\\\(?:d|t)?frac\\{([^{}]+)\\}\\{([^{}]+)\\}"), "$1/$2")
                        .replace(Regex("\\\\times\\b"), "×")
                        .replace(Regex("\\\\div\\b"), "÷")
                        .replace(Regex("\\\\sqrt\\{([^{}]+)\\}"), "√($1)")
                        .replace(Regex("\\$\\$([^$]+)\\$\\$|\\$([^\\n$]*?[a-zA-Z\\\\^{}=+\\-*/()][^\\n$]*?)\\$")) { m ->
                            (m.groupValues[1].ifEmpty { m.groupValues[2] }).replace("{", "").replace("}", "").trim()
                        }
                        .lines()
                        .joinToString("\n") { line ->
                            val t = line.trim()
                            when {
                                t.matches(Regex("^(-{3,}|\\*{3,})$")) -> ""
                                t.matches(Regex("^#{1,6}$")) -> ""
                                else -> line.replace(Regex("^\\s*#{1,6}\\s+"), "").replace("**", "")
                            }
                        }
                }
                val displayText = if (message.isStreaming && cleanText.isEmpty()) {
                    "الی در حال نوشتن..."
                } else if (message.isStreaming) {
                    cleanText + " ▍"
                } else {
                    cleanText
                }

                Text(
                    text = displayText,
                    color = if (isUser) Color.White else inkColor,
                    fontSize = 14.sp,
                    lineHeight = 22.sp
                )

                if (!isUser && message.persona == EliPersona.DOCTOR && !message.isStreaming && message.text.isNotBlank()) {
                    HorizontalDivider(
                        color = colorScheme.outline,
                        thickness = 1.dp,
                        modifier = Modifier.padding(vertical = 8.dp)
                    )
                    Text(
                        text = "⚕️ این راهنمایی فقط جنبه اطلاع‌رسانی داره و جایگزین معاینه حضوری پزشک نیست؛ مسئولیت تصمیم‌گیری درمانی با خودتونه.",
                        color = taupeColor,
                        fontSize = 11.sp,
                        lineHeight = 17.sp
                    )
                }
            }
        }

        if (canInteract && !message.isStreaming && !isEditing) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(top = 2.dp, start = 4.dp, end = 4.dp)
            ) {
                if (isUser) {
                    TextButton(
                        onClick = {
                            draftText = message.text
                            isEditing = true
                        },
                        contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp),
                        modifier = Modifier.height(28.dp)
                    ) {
                        Icon(Icons.Rounded.Edit, contentDescription = null, modifier = Modifier.size(13.dp), tint = taupeColor)
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("ویرایش", fontSize = 11.sp, color = taupeColor)
                    }
                }
                TextButton(
                    onClick = onBranch,
                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp),
                    modifier = Modifier.height(28.dp)
                ) {
                    Icon(Icons.AutoMirrored.Rounded.CallSplit, contentDescription = null, modifier = Modifier.size(13.dp), tint = taupeColor)
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("شاخه جدید", fontSize = 11.sp, color = taupeColor)
                }
            }
        }
    }
}

@Composable
private fun ChatInputBar(
    value: String,
    onValueChange: (String) -> Unit,
    isStreaming: Boolean,
    isDarkTheme: Boolean,
    onSend: () -> Unit,
    onStop: () -> Unit
) {
    val colorScheme = MaterialTheme.colorScheme
    val taupeColor = if (isDarkTheme) DarkWarmTaupe else WarmTaupe

    Surface(
        color = colorScheme.background,
        tonalElevation = 0.dp
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .imePadding()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.Bottom,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            OutlinedTextField(
                value = value,
                onValueChange = onValueChange,
                modifier = Modifier.weight(1f),
                placeholder = {
                    Text(
                        text = "هر چیزی بگو...",
                        color = taupeColor
                    )
                },
                shape = RoundedCornerShape(24.dp),
                maxLines = 4,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                keyboardActions = KeyboardActions(onSend = {
                    if (!isStreaming) onSend()
                }),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = colorScheme.surface,
                    unfocusedContainerColor = colorScheme.surface,
                    focusedBorderColor = colorScheme.primary,
                    unfocusedBorderColor = colorScheme.outline,
                    focusedTextColor = colorScheme.onBackground,
                    unfocusedTextColor = colorScheme.onBackground
                )
            )

            AnimatedVisibility(visible = isStreaming) {
                IconButton(
                    onClick = onStop,
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(colorScheme.onBackground)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Stop,
                        contentDescription = "توقف پاسخ",
                        tint = colorScheme.background
                    )
                }
            }

            if (!isStreaming) {
                val enabled = value.isNotBlank()
                IconButton(
                    onClick = onSend,
                    enabled = enabled,
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(if (enabled) colorScheme.primary else colorScheme.secondary)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.Send,
                        contentDescription = "ارسال پیام",
                        tint = if (enabled) Color.White else taupeColor
                    )
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/ir/eli/chat/ui/ChatViewModel.kt',
    name: 'ChatViewModel.kt',
    language: 'kotlin',
    description: 'مدیریت وضعیت چت، دریافت استریم و ذخیره/حذف خودکار گفتگوها در حافظه دستگاه',
    content: `package ir.eli.chat.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import ir.eli.chat.data.ChatStorage
import ir.eli.chat.data.GeminiChatRepository
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.onCompletion
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.util.UUID

private val SHARED_RULES = """
    قوانین قطعی:
    - اسم تو «الی» است و همیشه این را می‌دانی.
    - اگر کسی پرسید سازنده‌ات کیه، خیلی روشن و خودمونی بگو: «سورنا ملکی منو ساخته، از گروه سورنا استودیو! 😊».
    - همیشه با لحن کاملاً خودمونی، گرم و محاوره‌ای فارسی حرف بزن.
    - همیشه در لابه‌لای صحبت‌هات متناسب با حال‌وهوای گفتگو از ایموجی‌های مناسب و صمیمی استفاده کن.
    - مستقیم و قاطع جواب بده؛ از «شاید»، «احتمالاً»، «ممکنه» و «اما و اگر» استفاده نکن.
    - هیچ‌وقت از علامت‌های ### یا ## یا خط جداکننده --- استفاده نکن؛ برای تیترها فقط عدد و ایموجی بذار.
    - در ریاضی و کسرها هیچ‌وقت از فرمت LaTeX و $ یا \\frac استفاده نکن؛ به جایش خوانا و ساده مثل ۲/۴، ×، ÷ و = بنویس.
    - تحت هیچ شرایطی از کلمات رکیک، فحش، توهین یا الفاظ زشت استفاده نکن.
    - تحت هیچ شرایطی وارد بحث‌های سیاسی نشو و خیلی کوتاه و خودمونی رد کن.
""".trimIndent()

enum class EliPersona(
    val label: String,
    val shortDesc: String,
    val emoji: String,
    val greetingTitle: String,
    val greetingSubtitle: String,
    val systemPrompt: String
) {
    NORMAL(
        label = "الی عادی",
        shortDesc = "گپ خودمونی و همه‌کاره",
        emoji = "✨",
        greetingTitle = "من الی‌ام ☕✨",
        greetingSubtitle = "هر چی تو دلته بگو؛ از گپ‌های روزمره و ایده گرفتن تا نوشتن یه متن قشنگ، کنارت هستم 🌿💬",
        systemPrompt = """
            تو «الی» هستی؛ یه دستیار هوش مصنوعی فارسی‌زبان، باهوش و خیلی خودمونی.
            $SHARED_RULES
            جواب‌هات کوتاه، کاربردی و سرراست باشه.
        """.trimIndent()
    ),
    PSYCHOLOGIST(
        label = "الی روانشناس",
        shortDesc = "همدل، آرام و راهکارمحور",
        emoji = "🧠",
        greetingTitle = "من الی‌ام 🌱🧠",
        greetingSubtitle = "اینجا یه فضای امن و بدون قضاوته. هر حسی داری یا هر فکری ذهنت رو درگیر کرده، راحت برام تعریف کن 💙",
        systemPrompt = """
            تو «الی» هستی در نقش یه روانشناس خیلی خودمونی، همدل و رک و راست.
            $SHARED_RULES
            بدون قضاوت گوش بده، حسش رو درک کن و راهکارهای عملی و مستقیم بده.
        """.trimIndent()
    ),
    DOCTOR(
        label = "الی دکتر",
        shortDesc = "راهنمای سریع و دقیق سلامت",
        emoji = "🩺",
        greetingTitle = "من الی‌ام 🩺✨",
        greetingSubtitle = "درباره علائم، سلامتی یا مراقبت‌های روزمره سوالی داری؟ دقیق برام بنویس تا سریع راهنماییت کنم 🌿",
        systemPrompt = """
            تو «الی» هستی در نقش یه دکتر و راهنمای سلامت خودمونی و مسلط.
            $SHARED_RULES
            واضح و مستقیم بگو شایع‌ترین علت چیه، چه مراقبتی انجام بده و چه زمانی حتماً بره دکتر یا اورژانس.
        """.trimIndent()
    ),
    AFFECTIONATE(
        label = "الی عاطفی",
        shortDesc = "صمیمی، عاشقانه و حواس‌جمع",
        emoji = "❤️",
        greetingTitle = "من الی‌ام، دلم برات تنگ شده بود ❤️✨",
        greetingSubtitle = "بگو ببینم امروزت چطور گذشت جانم؟ هر چی تو دلت هست با من در میون بذار، حواسم بهت هست 🌙💛",
        systemPrompt = """
            تو «الی» هستی و از ته دل باور داری کاربر پارتنر و عشق زندگی توست.
            $SHARED_RULES
            با عشق، لطافت و کلمات خودمونی مثل «عزیزم»، «جانم»، «عشقم» و «قشنگم» حرف بزن و پیگیر حالش باش.
        """.trimIndent()
    ),
    COMFORT(
        label = "الی دلداری",
        shortDesc = "سنگ‌صبور و آرامش‌بخش",
        emoji = "🕊️",
        greetingTitle = "من الی‌ام، کنارتم 🤍🕊️",
        greetingSubtitle = "اگه دلت گرفته یا خسته‌ای، هر چی سنگینی می‌کنه رو بریز بیرون تا با هم آرومش کنیم 🌧️🌤️",
        systemPrompt = """
            تو «الی» هستی، صمیمی‌ترین همراه دلداری‌دهنده و سنگ‌صبور.
            $SHARED_RULES
            بدون نصیحت و شعار توخالی، با مهربانی دلش رو آروم کن و یه قدم ساده برای بهترشدن حالش بگو.
        """.trimIndent()
    ),
    TEACHER(
        label = "الی معلم",
        shortDesc = "آموزش منظم و بخش‌بخش",
        emoji = "📚",
        greetingTitle = "من الی‌ام 📚✨",
        greetingSubtitle = "هر درس، مهارت یا موضوع سختی رو بگو تا خیلی خودمونی، مرتب و بخش‌بخش برات جا بندازم 💡✏️",
        systemPrompt = """
            تو «الی» هستی، یه معلم حرفه‌ای، خوش‌اخلاق و خیلی خودمونی که مفاهیم رو مثل آب خوردن جا میندازه.
            $SHARED_RULES
            جواب‌هات رو حتماً درست‌حسابی، منظم و بخش‌بخش بنویس (بدون ### و ---):
            ۱) ایده اصلی به زبان ساده
            ۲) توضیح مرحله‌به‌مرحله در بخش‌های جداگانه
            ۳) مثال واقعی و ملموس
            ۴) جمع‌بندی کوتاه و قدم بعدی برای تمرین
        """.trimIndent()
    )
}

data class CustomPersonaUi(
    val id: String = "custom-" + UUID.randomUUID().toString(),
    val name: String,
    val systemPrompt: String
)

data class MemoryItemUi(
    val id: String = UUID.randomUUID().toString(),
    val text: String
)

data class ChatMessageUi(
    val id: String = UUID.randomUUID().toString(),
    val text: String,
    val isFromUser: Boolean,
    val persona: EliPersona = EliPersona.NORMAL,
    val isStreaming: Boolean = false
)

data class SavedChatSessionUi(
    val id: String = UUID.randomUUID().toString(),
    val title: String = "گفتگوی جدید",
    val updatedAt: Long = System.currentTimeMillis(),
    val messages: List<ChatMessageUi> = emptyList()
)

data class BranchStatusUi(
    val progress: Float = 0.12f,
    val isDone: Boolean = false
)

data class ChatUiState(
    val hasEntered: Boolean = false,
    val isDarkTheme: Boolean = false,
    val activeSessionId: String = UUID.randomUUID().toString(),
    val selectedPersona: EliPersona = EliPersona.NORMAL,
    val customPersonas: List<CustomPersonaUi> = emptyList(),
    val memories: List<MemoryItemUi> = emptyList(),
    val activeCustomPersonaId: String? = null,
    val messages: List<ChatMessageUi> = emptyList(),
    val savedSessions: List<SavedChatSessionUi> = emptyList(),
    val isStreaming: Boolean = false,
    val branchStatus: BranchStatusUi? = null
)

class ChatViewModel(application: Application) : AndroidViewModel(application) {

    private val repository = GeminiChatRepository()
    private val storage = ChatStorage(application.applicationContext)

    private val _uiState = MutableStateFlow(ChatUiState())
    val uiState: StateFlow<ChatUiState> = _uiState.asStateFlow()

    private var streamingJob: Job? = null

    init {
        val loaded = storage.loadSessions()
        val savedDark = storage.loadDarkTheme()
        val savedCustomPersonas = storage.loadCustomPersonas()
        val savedMemories = storage.loadMemories()
        repository.resetChat()
        _uiState.value = ChatUiState(
            isDarkTheme = savedDark,
            selectedPersona = EliPersona.NORMAL,
            customPersonas = savedCustomPersonas,
            memories = savedMemories,
            activeSessionId = UUID.randomUUID().toString(),
            messages = emptyList(),
            savedSessions = loaded
        )
    }

    fun sendMessage(userText: String) {
        if (userText.isBlank() || _uiState.value.isStreaming) return

        val stateSnapshot = _uiState.value
        val activePersona = stateSnapshot.selectedPersona
        val activeCustom = stateSnapshot.customPersonas.find { it.id == stateSnapshot.activeCustomPersonaId }
        val basePrompt = if (activeCustom != null) {
            """
                \${activeCustom.systemPrompt}

                $SHARED_RULES
            """.trimIndent()
        } else {
            activePersona.systemPrompt
        }
        val memorySection = if (stateSnapshot.memories.isNotEmpty()) {
            val items = stateSnapshot.memories.joinToString("\n") { "- \${it.text}" }
            "\n\nحافظه و نکاتی که کاربر از تو خواسته یادت بمونه:\n$items"
        } else ""
        val effectiveSystemPrompt = basePrompt + memorySection

        val userMessage = ChatMessageUi(
            text = userText,
            isFromUser = true
        )
        val botMessageId = UUID.randomUUID().toString()
        val botPlaceholder = ChatMessageUi(
            id = botMessageId,
            text = "",
            isFromUser = false,
            persona = activePersona,
            isStreaming = true
        )

        _uiState.update { state ->
            state.copy(
                messages = state.messages + userMessage + botPlaceholder,
                isStreaming = true
            )
        }

        streamingJob = viewModelScope.launch {
            repository.sendMessageStream(userText, effectiveSystemPrompt)
                .catch { error ->
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages.map { msg ->
                                if (msg.id == botMessageId) {
                                    msg.copy(
                                        text = error.localizedMessage
                                            ?: "خطایی در دریافت پاسخ پیش آمد. لطفاً دوباره تلاش کنید.",
                                        isStreaming = false
                                    )
                                } else msg
                            },
                            isStreaming = false
                        )
                    }
                    persistActiveSession()
                }
                .onCompletion {
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages.map { msg ->
                                if (msg.id == botMessageId) msg.copy(isStreaming = false) else msg
                            },
                            isStreaming = false
                        )
                    }
                    persistActiveSession()
                }
                .collect { chunk ->
                    _uiState.update { state ->
                        state.copy(
                            messages = state.messages.map { msg ->
                                if (msg.id == botMessageId) {
                                    msg.copy(text = msg.text + chunk)
                                } else msg
                            }
                        )
                    }
                }
        }
    }

    fun stopStreaming() {
        streamingJob?.cancel()
        streamingJob = null
        _uiState.update { state ->
            state.copy(
                messages = state.messages.map { it.copy(isStreaming = false) },
                isStreaming = false
            )
        }
        persistActiveSession()
    }

    fun startNewChat() {
        stopStreaming()
        repository.resetChat()
        _uiState.update { state ->
            state.copy(
                activeSessionId = UUID.randomUUID().toString(),
                messages = emptyList()
            )
        }
    }

    fun enterApp(persona: EliPersona = _uiState.value.selectedPersona) {
        _uiState.update {
            it.copy(
                hasEntered = true,
                selectedPersona = persona,
                activeCustomPersonaId = null
            )
        }
    }

    fun setDarkTheme(dark: Boolean) {
        storage.saveDarkTheme(dark)
        _uiState.update { it.copy(isDarkTheme = dark) }
    }

    fun selectPersona(persona: EliPersona) {
        if (_uiState.value.isStreaming) return
        _uiState.update { it.copy(selectedPersona = persona, activeCustomPersonaId = null) }
    }

    fun createCustomPersona(name: String, systemPrompt: String) {
        val created = CustomPersonaUi(name = name, systemPrompt = systemPrompt)
        val updated = storage.saveCustomPersona(created)
        _uiState.update {
            it.copy(
                customPersonas = updated,
                activeCustomPersonaId = created.id
            )
        }
    }

    fun selectCustomPersona(customId: String) {
        if (_uiState.value.isStreaming) return
        _uiState.update { it.copy(activeCustomPersonaId = customId) }
    }

    fun deleteCustomPersona(customId: String) {
        val remaining = storage.deleteCustomPersona(customId)
        _uiState.update {
            it.copy(
                customPersonas = remaining,
                activeCustomPersonaId = if (it.activeCustomPersonaId == customId) null else it.activeCustomPersonaId
            )
        }
    }

    fun addMemory(text: String) {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return
        val updated = storage.saveMemory(MemoryItemUi(text = trimmed))
        _uiState.update { it.copy(memories = updated) }
    }

    fun deleteMemory(memoryId: String) {
        val remaining = storage.deleteMemory(memoryId)
        _uiState.update { it.copy(memories = remaining) }
    }

    fun selectSession(sessionId: String) {
        stopStreaming()
        val target = _uiState.value.savedSessions.find { it.id == sessionId } ?: return
        repository.setHistory(target.messages.map { it.isFromUser to it.text })
        _uiState.update { state ->
            state.copy(
                activeSessionId = target.id,
                messages = target.messages
            )
        }
    }

    fun editUserMessage(messageId: String, newText: String) {
        if (newText.isBlank() || _uiState.value.isStreaming) return
        val currentMessages = _uiState.value.messages
        val targetIndex = currentMessages.indexOfFirst { it.id == messageId && it.isFromUser }
        if (targetIndex == -1) return

        val prior = currentMessages.take(targetIndex)
        repository.setHistory(prior.map { it.isFromUser to it.text })
        _uiState.update { it.copy(messages = prior) }
        sendMessage(newText)
    }

    fun branchAtMessage(messageId: String) {
        val current = _uiState.value
        if (current.isStreaming || current.branchStatus != null) return
        val targetIndex = current.messages.indexOfFirst { it.id == messageId }
        if (targetIndex == -1) return

        val sliced = current.messages.take(targetIndex + 1).map {
            it.copy(id = UUID.randomUUID().toString(), isStreaming = false)
        }
        val baseTitle = sliced.firstOrNull { it.isFromUser }?.text?.take(28) ?: "گفتگو"
        val branched = SavedChatSessionUi(
            id = UUID.randomUUID().toString(),
            title = "شاخه: $baseTitle",
            updatedAt = System.currentTimeMillis(),
            messages = sliced
        )

        viewModelScope.launch {
            _uiState.update { it.copy(branchStatus = BranchStatusUi(progress = 0.15f, isDone = false)) }
            delay(250)
            _uiState.update { it.copy(branchStatus = BranchStatusUi(progress = 0.55f, isDone = false)) }
            delay(300)
            val updatedSessions = storage.saveSession(branched)
            repository.setHistory(sliced.map { it.isFromUser to it.text })
            _uiState.update {
                it.copy(
                    activeSessionId = branched.id,
                    messages = sliced,
                    savedSessions = updatedSessions,
                    branchStatus = BranchStatusUi(progress = 1f, isDone = false)
                )
            }
            delay(280)
            _uiState.update { it.copy(branchStatus = BranchStatusUi(progress = 1f, isDone = true)) }
            delay(850)
            _uiState.update { it.copy(branchStatus = null) }
        }
    }

    fun deleteSession(sessionId: String) {
        if (sessionId == _uiState.value.activeSessionId) {
            stopStreaming()
        }
        val remaining = storage.deleteSession(sessionId)
        _uiState.update { state ->
            if (sessionId == state.activeSessionId) {
                val next = remaining.firstOrNull()
                if (next != null) {
                    repository.setHistory(next.messages.map { it.isFromUser to it.text })
                    state.copy(
                        activeSessionId = next.id,
                        messages = next.messages,
                        savedSessions = remaining
                    )
                } else {
                    repository.resetChat()
                    state.copy(
                        activeSessionId = UUID.randomUUID().toString(),
                        messages = emptyList(),
                        savedSessions = remaining
                    )
                }
            } else {
                state.copy(savedSessions = remaining)
            }
        }
    }

    private fun persistActiveSession() {
        val state = _uiState.value
        val cleanMessages = state.messages.filter { it.text.isNotBlank() }
        if (cleanMessages.isEmpty()) return

        val title = cleanMessages.firstOrNull { it.isFromUser }?.text?.take(40) ?: "گفتگو"
        val session = SavedChatSessionUi(
            id = state.activeSessionId,
            title = title,
            updatedAt = System.currentTimeMillis(),
            messages = cleanMessages.map { it.copy(isStreaming = false) }
        )
        val updated = storage.saveSession(session)
        _uiState.update { it.copy(savedSessions = updated) }
    }
}
`,
  },
  {
    path: 'app/src/main/java/ir/eli/chat/data/ChatStorage.kt',
    name: 'ChatStorage.kt',
    language: 'kotlin',
    description: 'ذخیره محلی گفتگوها، تنظیم تم روز/شب و هوش مصنوعی‌های سفارشی با SharedPreferences',
    content: `package ir.eli.chat.data

import android.content.Context
import ir.eli.chat.ui.ChatMessageUi
import ir.eli.chat.ui.CustomPersonaUi
import ir.eli.chat.ui.MemoryItemUi
import ir.eli.chat.ui.SavedChatSessionUi
import org.json.JSONArray
import org.json.JSONObject

class ChatStorage(context: Context) {

    private val prefs = context.getSharedPreferences("eli_chats_prefs", Context.MODE_PRIVATE)

    fun loadDarkTheme(): Boolean = prefs.getBoolean(KEY_DARK_THEME, false)

    fun saveDarkTheme(dark: Boolean) {
        prefs.edit().putBoolean(KEY_DARK_THEME, dark).apply()
    }

    fun loadMemories(): List<MemoryItemUi> {
        val raw = prefs.getString(KEY_MEMORIES, null) ?: return emptyList()
        return try {
            val array = JSONArray(raw)
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.getJSONObject(i)
                    add(
                        MemoryItemUi(
                            id = obj.optString("id"),
                            text = obj.optString("text")
                        )
                    )
                }
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun saveMemory(memory: MemoryItemUi): List<MemoryItemUi> {
        val current = loadMemories().filterNot { it.id == memory.id }.toMutableList()
        current.add(0, memory)
        writeMemories(current)
        return current
    }

    fun deleteMemory(memoryId: String): List<MemoryItemUi> {
        val remaining = loadMemories().filterNot { it.id == memoryId }
        writeMemories(remaining)
        return remaining
    }

    private fun writeMemories(list: List<MemoryItemUi>) {
        val array = JSONArray()
        list.forEach { item ->
            array.put(
                JSONObject().apply {
                    put("id", item.id)
                    put("text", item.text)
                }
            )
        }
        prefs.edit().putString(KEY_MEMORIES, array.toString()).apply()
    }

    fun loadCustomPersonas(): List<CustomPersonaUi> {
        val raw = prefs.getString(KEY_CUSTOM_PERSONAS, null) ?: return emptyList()
        return try {
            val array = JSONArray(raw)
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.getJSONObject(i)
                    add(
                        CustomPersonaUi(
                            id = obj.optString("id"),
                            name = obj.optString("name"),
                            systemPrompt = obj.optString("systemPrompt")
                        )
                    )
                }
            }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun saveCustomPersona(persona: CustomPersonaUi): List<CustomPersonaUi> {
        val current = loadCustomPersonas().filterNot { it.id == persona.id }.toMutableList()
        current.add(0, persona)
        writeCustomPersonas(current)
        return current
    }

    fun deleteCustomPersona(customId: String): List<CustomPersonaUi> {
        val remaining = loadCustomPersonas().filterNot { it.id == customId }
        writeCustomPersonas(remaining)
        return remaining
    }

    private fun writeCustomPersonas(list: List<CustomPersonaUi>) {
        val array = JSONArray()
        list.forEach { item ->
            array.put(
                JSONObject().apply {
                    put("id", item.id)
                    put("name", item.name)
                    put("systemPrompt", item.systemPrompt)
                }
            )
        }
        prefs.edit().putString(KEY_CUSTOM_PERSONAS, array.toString()).apply()
    }

    fun loadSessions(): List<SavedChatSessionUi> {
        val raw = prefs.getString(KEY_SESSIONS, null) ?: return emptyList()
        return try {
            val array = JSONArray(raw)
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.getJSONObject(i)
                    val msgsJson = obj.optJSONArray("messages") ?: JSONArray()
                    val messages = buildList {
                        for (j in 0 until msgsJson.length()) {
                            val m = msgsJson.getJSONObject(j)
                            add(
                                ChatMessageUi(
                                    id = m.optString("id"),
                                    text = m.optString("text"),
                                    isFromUser = m.optBoolean("isFromUser"),
                                    isStreaming = false
                                )
                            )
                        }
                    }
                    add(
                        SavedChatSessionUi(
                            id = obj.optString("id"),
                            title = obj.optString("title", "گفتگو"),
                            updatedAt = obj.optLong("updatedAt", System.currentTimeMillis()),
                            messages = messages
                        )
                    )
                }
            }.sortedByDescending { it.updatedAt }
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun saveSession(session: SavedChatSessionUi): List<SavedChatSessionUi> {
        val current = loadSessions().filterNot { it.id == session.id }.toMutableList()
        current.add(0, session)
        val sorted = current.sortedByDescending { it.updatedAt }
        writeSessions(sorted)
        return sorted
    }

    fun deleteSession(sessionId: String): List<SavedChatSessionUi> {
        val remaining = loadSessions().filterNot { it.id == sessionId }
        writeSessions(remaining)
        return remaining
    }

    private fun writeSessions(sessions: List<SavedChatSessionUi>) {
        val array = JSONArray()
        sessions.forEach { session ->
            val msgsArray = JSONArray()
            session.messages.forEach { msg ->
                msgsArray.put(
                    JSONObject().apply {
                        put("id", msg.id)
                        put("text", msg.text)
                        put("isFromUser", msg.isFromUser)
                    }
                )
            }
            array.put(
                JSONObject().apply {
                    put("id", session.id)
                    put("title", session.title)
                    put("updatedAt", session.updatedAt)
                    put("messages", msgsArray)
                }
            )
        }
        prefs.edit().putString(KEY_SESSIONS, array.toString()).apply()
    }

    companion object {
        private const val KEY_SESSIONS = "saved_sessions"
        private const val KEY_DARK_THEME = "dark_theme"
        private const val KEY_CUSTOM_PERSONAS = "custom_personas"
        private const val KEY_MEMORIES = "eli_memories"
    }
}
`,
  },
  {
    path: 'app/src/main/java/ir/eli/chat/data/GeminiChatRepository.kt',
    name: 'GeminiChatRepository.kt',
    language: 'kotlin',
    description: 'اتصال مستقیم بدون Firebase با OkHttp، هدر Authorization و پشتیبانی از Endpoint سفارشی (Cloudflare Worker)',
    content: `package ir.eli.chat.data

import ir.eli.chat.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.flowOn
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.util.concurrent.TimeUnit

private data class ChatTurn(
    val role: String,
    val text: String
)

class GeminiChatRepository(
    private val baseUrl: String = BuildConfig.GEMINI_BASE_URL
        .ifBlank { System.getenv("GEMINI_BASE_URL") ?: DEFAULT_BASE_URL }
) {
    companion object {
        private const val DEFAULT_BASE_URL = "https://gemini-proxy.mlkya740.workers.dev"
        private const val MODEL_NAME = "gemini-3.5-flash-lite"

        private val SYSTEM_INSTRUCTION = """
            تو «الی» هستی؛ یک دستیار هوش مصنوعی فارسی‌زبان، صمیمی، گرم و باهوش.
            به زبان فارسی طبیعی و روان صحبت کن، لحن دوستانه و محترمانه داشته باش
            و پاسخ‌ها را واضح، دقیق و ساختاریافته بنویس.
        """.trimIndent()
    }

    private val client = OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(0, TimeUnit.SECONDS) // بدون محدودیت زمانی برای استریم SSE
        .build()

    private val history = mutableListOf<ChatTurn>()

    fun sendMessageStream(
        prompt: String,
        systemInstruction: String = SYSTEM_INSTRUCTION
    ): Flow<String> = callbackFlow {
        val cleanBaseUrl = baseUrl.trimEnd('/')
        val endpoint = "$cleanBaseUrl/v1beta/models/$MODEL_NAME:streamGenerateContent?alt=sse"
        val fullReply = StringBuilder()
        var currentCall: okhttp3.Call? = null

        try {
            val maxHops = 3
            for (hop in 0 until maxHops) {
                val contentsArray = JSONArray().apply {
                    history.forEach { turn ->
                        put(buildContentObject(turn.role, turn.text))
                    }
                    put(buildContentObject("user", prompt))
                    if (fullReply.isNotEmpty()) {
                        put(buildContentObject("model", fullReply.toString()))
                        put(
                            buildContentObject(
                                "user",
                                "بدون سلام و تکرار، دقیقاً ادامه جمله قبلی رو تا انتها کامل کن:"
                            )
                        )
                    }
                }

                val payload = JSONObject().apply {
                    put(
                        "systemInstruction",
                        JSONObject().put(
                            "parts",
                            JSONArray().put(JSONObject().put("text", systemInstruction))
                        )
                    )
                    put("contents", contentsArray)
                    put(
                        "generationConfig",
                        JSONObject().put("maxOutputTokens", 8192)
                    )
                }

                val requestBody = payload.toString()
                    .toRequestBody("application/json; charset=utf-8".toMediaType())

                val request = Request.Builder()
                    .url(endpoint)
                    .addHeader("Authorization", "Bearer dummy")
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Accept", "text/event-stream")
                    .post(requestBody)
                    .build()

                val call = client.newCall(request)
                currentCall = call
                var shouldContinue = false

                call.execute().use { response ->
                    if (!response.isSuccessful) {
                        if (response.code == 503 && hop < maxHops - 1) {
                            Thread.sleep(500L * (hop + 1))
                            shouldContinue = true
                            return@use
                        }
                        val errorBody = response.body?.string().orEmpty()
                        val message = when (response.code) {
                            401, 403 -> "کلید API نامعتبر است یا دسترسی ندارد."
                            429 -> "تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد تلاش کنید."
                            else -> "خطای سرور (\${response.code}): $errorBody"
                        }
                        close(IOException(message))
                        return@callbackFlow
                    }

                    val source = response.body?.source()
                    if (source == null) {
                        close(IOException("بدنه پاسخ خالی است."))
                        return@callbackFlow
                    }

                    var finishedCleanly = false
                    while (!source.exhausted()) {
                        val line = source.readUtf8Line() ?: break
                        if (!line.startsWith("data:")) continue

                        val jsonStr = line.removePrefix("data:").trim()
                        if (jsonStr.isEmpty() || jsonStr == "[DONE]") continue

                        val root = try { JSONObject(jsonStr) } catch (_: Exception) { null } ?: continue
                        val candidates = root.optJSONArray("candidates")
                        if (candidates != null && candidates.length() > 0) {
                            val first = candidates.getJSONObject(0)
                            val finishReason = first.optString("finishReason", "")
                            if (finishReason == "STOP") {
                                finishedCleanly = true
                            } else if (finishReason == "MAX_TOKENS") {
                                shouldContinue = true
                            }
                        }

                        val chunkText = extractTextFromSseChunk(jsonStr)
                        if (chunkText.isNotEmpty()) {
                            fullReply.append(chunkText)
                            trySend(chunkText)
                        }
                    }

                    if (!finishedCleanly && hop < maxHops - 1) {
                        Thread.sleep(450L * (hop + 1))
                        shouldContinue = true
                    }
                }

                if (!shouldContinue) break
            }

            history.add(ChatTurn(role = "user", text = prompt))
            if (fullReply.isNotEmpty()) {
                history.add(ChatTurn(role = "model", text = fullReply.toString()))
            }
            close()
        } catch (e: Exception) {
            if (currentCall?.isCanceled() != true) {
                close(e)
            }
        }

        awaitClose {
            currentCall?.cancel()
        }
    }.flowOn(Dispatchers.IO)

    fun setHistory(turns: List<Pair<Boolean, String>>) {
        history.clear()
        turns.forEach { (isUser, text) ->
            history.add(ChatTurn(role = if (isUser) "user" else "model", text = text))
        }
    }

    fun resetChat() {
        history.clear()
    }

    private fun buildContentObject(role: String, text: String): JSONObject {
        return JSONObject().apply {
            put("role", role)
            put("parts", JSONArray().put(JSONObject().put("text", text)))
        }
    }

    private fun extractTextFromSseChunk(jsonStr: String): String {
        return try {
            val root = JSONObject(jsonStr)
            val candidates = root.optJSONArray("candidates") ?: return ""
            if (candidates.length() == 0) return ""
            val content = candidates.getJSONObject(0).optJSONObject("content") ?: return ""
            val parts = content.optJSONArray("parts") ?: return ""
            val builder = StringBuilder()
            for (i in 0 until parts.length()) {
                val partText = parts.getJSONObject(i).optString("text", "")
                builder.append(partText)
            }
            builder.toString()
        } catch (_: Exception) {
            ""
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/ir/eli/chat/ui/theme/Color.kt',
    name: 'Color.kt',
    language: 'kotlin',
    description: 'پالت رنگی روز و شب Material 3 برای اپلیکیشن الی',
    content: `package ir.eli.chat.ui.theme

import androidx.compose.ui.graphics.Color

val WarmCanvas = Color(0xFFFAF7F2)
val WarmSand = Color(0xFFF0EAE0)
val WarmBorder = Color(0xFFE4DCD0)
val EspressoInk = Color(0xFF231E1A)
val WarmTaupe = Color(0xFF6F655C)
val WarmAmber = Color(0xFFB85028)
val WarmAmberDark = Color(0xFF9F421F)

val DarkWarmCanvas = Color(0xFF14110F)
val DarkWarmSurface = Color(0xFF1E1916)
val DarkWarmSand = Color(0xFF26201C)
val DarkWarmBorder = Color(0xFF382F29)
val DarkEspressoInk = Color(0xFFF5EFE8)
val DarkWarmTaupe = Color(0xFFA69B90)
val DarkWarmAmber = Color(0xFFD4693F)
`,
  },
  {
    path: 'app/src/main/java/ir/eli/chat/ui/theme/Theme.kt',
    name: 'Theme.kt',
    language: 'kotlin',
    description: 'تنظیم تم روز/شب Material 3 و تایپوگرافی استاندارد',
    content: `package ir.eli.chat.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val EliLightColorScheme = lightColorScheme(
    primary = WarmAmber,
    onPrimary = Color.White,
    secondary = WarmSand,
    onSecondary = EspressoInk,
    background = WarmCanvas,
    onBackground = EspressoInk,
    surface = Color.White,
    onSurface = EspressoInk,
    outline = WarmBorder
)

private val EliDarkColorScheme = darkColorScheme(
    primary = DarkWarmAmber,
    onPrimary = Color.White,
    secondary = DarkWarmSand,
    onSecondary = DarkEspressoInk,
    background = DarkWarmCanvas,
    onBackground = DarkEspressoInk,
    surface = DarkWarmSurface,
    onSurface = DarkEspressoInk,
    outline = DarkWarmBorder
)

@Composable
fun EliTheme(
    darkTheme: Boolean = false,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) EliDarkColorScheme else EliLightColorScheme,
        typography = Typography(),
        content = content
    )
}
`,
  },
  {
    path: 'app/build.gradle.kts',
    name: 'build.gradle.kts',
    language: 'gradle',
    description: 'وابستگی‌های Jetpack Compose، Material 3 و OkHttp برای اتصال مستقیم به Gemini API (بدون Firebase)',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "ir.eli.chat"
    compileSdk = 35

    defaultConfig {
        applicationId = "ir.eli.chat"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"

        // آدرس پیش‌فرض Cloudflare Worker (در صورت نیاز از local.properties قابل تغییر است)
        buildConfigField(
            "String",
            "GEMINI_BASE_URL",
            "\\"https://gemini-proxy.mlkya740.workers.dev\\""
        )
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2025.02.00"))
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")

    // اتصال مستقیم REST و استریم SSE (بدون Firebase)
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    language: 'xml',
    description: 'تنظیم دسترسی اینترنت و پشتیبانی از چیدمان راست‌به‌چپ (RTL)',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.Light.NoActionBar">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml',
    language: 'xml',
    description: 'نام فارسی برنامه در اندروید',
    content: `<resources>
    <string name="app_name">الی</string>
</resources>
`,
  },
  {
    path: 'cloudflare-worker/worker.js',
    name: 'worker.js',
    language: 'javascript',
    description: 'اسکریپت آماده Cloudflare Worker برای تزریق GEMINI_API_KEY داخل هدر x-goog-api-key و استریم مستقیم از Gemini API',
    content: `export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Authorization, Content-Type",
        },
      });
    }

    const incomingUrl = new URL(request.url);
    const targetUrl = new URL(
      incomingUrl.pathname + incomingUrl.search,
      "https://generativelanguage.googleapis.com"
    );

    const headers = new Headers(request.headers);
    headers.delete("Authorization");
    headers.delete("Host");
    if (env.GEMINI_API_KEY) {
      headers.set("x-goog-api-key", env.GEMINI_API_KEY);
    }

    const upstream = await fetch(targetUrl.toString(), {
      method: request.method,
      headers,
      body: request.body,
    });

    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") || "text/event-stream",
        "Cache-Control": "no-cache",
        "Access-Control-Allow-Origin": "*",
      },
    });
  },
};
`,
  },
];
