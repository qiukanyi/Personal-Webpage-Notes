// 声明变量 noteContent，用于存储笔记内容输入框的 DOM 元素引用
let noteContent;
// 声明变量 RestoreDraftBtn，用于存储恢复草稿按钮的 DOM 元素引用
let RestoreDraftBtn;
// 声明变量 isRequired，用于存储当前草稿内容，初始化为空字符串
let isRequired = '';

// 使用事件委托监听noteContent输入事件，支持动态加载元素
// 为整个文档添加 input 事件监听器，这样可以捕获所有动态添加的 textarea 元素的输入事件
document.addEventListener('input', function(e) {
    // 监听所有textarea元素的输入事件
    // 检查事件目标是否存在，并且是否为 textarea 元素
    if (e.target && e.target.tagName.toLowerCase() === 'textarea') {
        // 当检测到 textarea 有输入时，调用 Provisional_draft 函数更新草稿
        Provisional_draft(e.target.value);   
       
  
    }
});

// 使用事件委托绑定恢复草稿按钮点击事件，支持动态元素和内部图标点击
// 为整个文档添加 click 事件监听器，这样可以捕获所有动态添加的恢复草稿按钮及其内部元素的点击事件
document.addEventListener('click', function(e) {
    // 检查点击目标是否为恢复草稿按钮或其内部元素
    if (e.target.closest('#RestoreDraftBtn')) {
        Restore_the_draft();
    }
    // 检查点击目标是否为标签
    const tagElement = e.target.closest('.filter-link[data-tag]');
    if (tagElement) {
        const tagText = tagElement.getAttribute('data-tag');
        filterNotesByTag(tagText);
    }
    // 处理分类标题点击
    const categoryElement = e.target.closest('.category-header[data-category]');
    if (categoryElement) {
        const category = categoryElement.dataset.category;
        filterNotesByCategory(category);
    }
});

// 显示笔记详情
function showNoteDetail(noteId) {
    // 根据ID查找笔记
    const note = notes.find(n => n.id === noteId);
    if (!note) return;
    // 替换为实际的创建日期
    document.getElementById('noteDetailDate').textContent = note.createdAt;
    // 设置当前笔记用于编辑
    currentNote = note;
    
    // 设置详情面板内容
    // 设置详情面板内容
    document.getElementById('noteDetailTitle').textContent = note.title || 'Untitled Note';
    document.getElementById('noteDetailCategory').textContent = note.category;
    // 设置详情面板内容
    document.getElementById('noteDetailTags').textContent = note.tags.join(', ');
    // 设置详情面板内容
    // 检查内容是否为空
    if (!note.content) {
        document.getElementById('noteDetailContent').innerHTML = '<p>暂无内容</p>';//笔记内容通过marked库解析为 HTML，并插入到页面元素中
    } else {
        document.getElementById('noteDetailContent').innerHTML = marked.parse(note.content || '');
    }
    
    // 高亮代码
    hljs.highlightAll();
    
    // 显示详情面板
    const detailPanel = document.getElementById('noteDetailPanel');
    detailPanel.classList.remove('w-0');
    detailPanel.classList.add('w-96');
}

// 打开编辑模态框
function openEditModal() {
    if (!currentNote) return;
    
    document.getElementById('editorModalTitle').textContent = '编辑笔记';
    document.getElementById('noteTitle').value = currentNote.title;
    document.getElementById('noteCategory').value = currentNote.category;
    document.getElementById('noteContent').value = currentNote.content;
    document.getElementById('noteTags').value = currentNote.tags.join(', ');
    
    document.getElementById('noteEditorModal').classList.remove('hidden');
}

// 添加编辑按钮事件监听
document.getElementById('editNoteBtn')?.addEventListener('click', openEditModal);

// 根据分类筛选笔记
function filterNotesByCategory(category) {
    const notesContainer = document.getElementById('notesContainer');
    const emptyState = document.getElementById('emptyNotesState');

    // 隐藏空状态提示（如果存在）
    if (emptyState) {
        emptyState.classList.add('hidden');
    }

    // 清空现有笔记（如果容器存在）
    if (notesContainer) {
        notesContainer.innerHTML = '';

        // 创建分类映射关系
        const categoryMap = {
            '前端开发': 'frontend',
            '后端开发': 'backend',
            '数据库': 'database',
            '网络与安全': 'network'
        };

        // 创建分类对应的示例笔记
        const noteTitles = {
            'frontend': ['Vue组件通信方式总结', 'React Hooks使用技巧', 'CSS Grid布局完全指南'],
            'backend': ['Node.js中间件开发', 'RESTful API设计最佳实践', '数据库索引优化技巧'],
            'database': ['MySQL事务隔离级别', 'MongoDB聚合管道操作', 'Redis缓存策略'],
            'network': ['HTTP/2性能优化', 'WebSocket实时通信', 'HTTPS安全配置']
        };

        // 获取对应的分类键名
        const categoryKey = categoryMap[category] || category;
        const titles = noteTitles[categoryKey] || ['分类笔记1', '分类笔记2', '分类笔记3'];

        titles.forEach(title => {
            const noteCard = document.createElement('div');
            noteCard.className = 'note-card bg-white rounded-lg shadow p-4 mb-4 cursor-pointer hover:shadow-md transition-shadow';
            noteCard.innerHTML = `
                <h3 class='font-bold text-lg mb-2'>${title}</h3>
                <p class='text-gray-600 text-sm'>这是一篇关于${category === 'frontend' ? '前端开发' : category === 'backend' ? '后端开发' : category === 'database' ? '数据库' : '网络与安全'}的示例笔记内容...</p>
                <div class='mt-3 flex items-center text-xs text-gray-500'>
                    <span class='bg-gray-100 px-2 py-1 rounded mr-2'>${category === 'frontend' ? '前端' : category === 'backend' ? '后端' : category === 'database' ? '数据库' : '网络'}</span>
                    <span>2023-11-15</span>
                </div>
            `;
            
            // 添加点击事件显示详情
            // 创建临时笔记对象
const tempNote = {
  id: 'temp_' + Math.random().toString(36).substr(2, 9),
  title: title,
  content: `# ${title}\n\n这是一篇关于${category === 'frontend' ? '前端开发' : category === 'backend' ? '后端开发' : category === 'database' ? '数据库' : '网络与安全'}的详细笔记内容。\n\n## 代码示例\n\n\`\`\`javascript\nfunction highlightCode() {\n  document.querySelectorAll('pre code').forEach((block) => {\n    hljs.highlightElement(block);\n  });\n}\n\`\`\`\n\n## 关键知识点\n\n- 这是知识点一\n- 这是知识点二\n- 这是知识点三`,
  category: category,
  tags: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
};

// 添加到笔记数组
notes.push(tempNote);

// 添加点击事件显示详情
noteCard.addEventListener('click', () => showNoteDetail(tempNote.id));
            notesContainer.appendChild(noteCard);
        });
    }
}

// 根据标签筛选笔记
function filterNotesByTag(tag) {
    const notesContainer = document.getElementById('notesContainer');
    const emptyState = document.getElementById('emptyNotesState');
    
    // 隐藏空状态提示（添加存在性检查）
    if (emptyState) {
        emptyState.classList.add('hidden');
    }
    
    // 清空现有笔记（添加存在性检查）
    if (notesContainer) {
        notesContainer.innerHTML = '';
    
    // 创建示例笔记卡片 - 实际应用中应从数据源获取
    const noteCard = document.createElement('div');
    noteCard.className = 'note-card bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden transition-all duration-300 cursor-pointer hover:shadow-md';
noteCard.addEventListener('click', () => showNoteDetail(`与${tag}相关的笔记`, `# 与${tag}相关的笔记\n\n这是一篇关于${tag}的示例笔记内容，展示了如何根据标签筛选和显示相关笔记。`));
    noteCard.innerHTML = `
        <div class="p-6">
            <h3 class="text-xl font-bold mb-2 text-gray-800 dark:text-white">与${tag}相关的笔记</h3>
            <p class="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">这是一篇关于${tag}的示例笔记内容，展示了如何根据标签筛选和显示相关笔记。</p>
            <div class="flex items-center justify-between">
                <span class="text-sm text-gray-500 dark:text-gray-400">2023-07-15</span>
                <span class="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs">${tag}</span>
            </div>
        </div>
    `;
    
    notesContainer.appendChild(noteCard);
}}

// 等待DOM加载完成后获取元素和加载草稿
// 监听 DOM 内容加载完成事件，确保在 DOM 元素都加载完成后再执行后续操作
window.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    // 通过 ID 获取笔记内容输入框的 DOM 元素引用，并赋值给 noteContent 变量
    noteContent = document.getElementById('noteContent');
    // 通过 ID 获取恢复草稿按钮的 DOM 元素引用，并赋值给 RestoreDraftBtn 变量
    RestoreDraftBtn = document.getElementById('RestoreDraftBtn');
    
    // 从localStorage加载保存的草稿
    // 从 localStorage 中获取之前保存的草稿内容，如果不存在则返回空字符串，并赋值给 isRequired 变量
    isRequired = localStorage.getItem('draftContent') || '';
});

//更新草稿
// 定义 Provisional_draft 函数，用于更新当前草稿内容并保存到 localStorage
function Provisional_draft(input)
{
    isRequired = input; // 保存输入值，将传入的输入值赋值给 isRequired 变量
    localStorage.setItem('draftContent', input); // 同步到localStorage实现持久化，将输入值保存到 localStorage 中
    return isRequired; // 返回当前的草稿内容
}

//恢复草稿 - 每次调用时重新获取元素引用确保存在性
// 定义 Restore_the_draft 函数，用于恢复之前保存的草稿内容
function Restore_the_draft()
{
    // 使用更精确的选择器匹配特定占位符的笔记输入框
    // 通过选择器查找具有特定占位符的 textarea 元素，并赋值给 currentNoteContent 变量
    const currentNoteContent = document.querySelector('textarea[placeholder="使用Markdown格式编写笔记内容..."]');
    // 检查是否找到了匹配的 textarea 元素，并且是否存在草稿内容
    if (currentNoteContent && isRequired) {
        // 若条件满足，将草稿内容赋值给找到的 textarea 元素的 value 属性
        currentNoteContent.value = isRequired;
        // 触发input事件以更新Markdown预览
        // 手动触发 textarea 的 input 事件，以便更新 Markdown 预览
        currentNoteContent.dispatchEvent(new Event('input'));
    }
}

// 移除未定义form变量的错误代码块
// 如需表单验证功能，请先正确获取表单元素

// 添加恢复草稿按钮事件监听
// 修复按钮ID匹配问题，确保与HTML中定义的ID一致
// 通过 ID 获取恢复草稿按钮的 DOM 元素引用，并赋值给 restoreDraftBtn 变量
const restoreDraftBtn = document.getElementById('RestoreDraftBtn');
// 检查是否成功获取到恢复草稿按钮的 DOM 元素
if (restoreDraftBtn) {
    // 若获取到元素，为其添加点击事件监听器，点击时调用 Restore_the_draft 函数
    restoreDraftBtn.addEventListener('click', Restore_the_draft);
}
