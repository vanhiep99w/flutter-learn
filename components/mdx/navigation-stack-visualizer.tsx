'use client';

import { useState } from 'react';

type StackEntry = {
  id: string;
  name: string;
  routeLabel: string;
  routeKind: 'page-backed' | 'pageless';
  opaque: boolean;
  keptState: string;
};

type LastEvent = {
  command: string;
  subtitle: string;
  explanation: string;
  disposed: string[];
  returnValue?: string;
  urlChanged?: 'updated' | 'unchanged';
  error?: string;
};

type NavigatorState = {
  stack: StackEntry[];
  event: LastEvent;
};

type GoRouterMode = 'nested' | 'top-level';

type GoRouterSimState = {
  routeStructure: GoRouterMode;
  url: string;
  stack: StackEntry[];
  event: LastEvent;
};

const NAV_HOME: StackEntry = {
  id: 'nav-home',
  name: 'TaskListPage',
  routeLabel: 'MaterialPageRoute (đáy stack)',
  routeKind: 'pageless',
  opaque: true,
  keptState: 'scroll: 240px • 12 mục',
};

const NAV_DETAIL: StackEntry = {
  id: 'nav-detail',
  name: 'TaskDetailPage',
  routeLabel: 'MaterialPageRoute',
  routeKind: 'pageless',
  opaque: true,
  keptState: 'taskId: #42 • tab: Ghi chú',
};

const NAV_EDITOR: StackEntry = {
  id: 'nav-editor',
  name: 'TaskEditorPage',
  routeLabel: 'MaterialPageRoute<TaskItem>',
  routeKind: 'pageless',
  opaque: true,
  keptState: 'TextEditingController đang mở',
};

const NAV_DONE: StackEntry = {
  id: 'nav-done',
  name: 'SavedPage',
  routeLabel: 'MaterialPageRoute',
  routeKind: 'pageless',
  opaque: true,
  keptState: 'Thông báo lưu thành công',
};

const NAV_DIALOG: StackEntry = {
  id: 'nav-dialog',
  name: 'ConfirmDialog',
  routeLabel: 'DialogRoute (opaque: false)',
  routeKind: 'pageless',
  opaque: false,
  keptState: 'Nền mờ bán trong suốt',
};

const INITIAL_NAV_STATE: NavigatorState = {
  stack: [NAV_HOME, NAV_DETAIL],
  event: {
    command: 'Navigator.push()',
    subtitle: 'Đẩy TaskDetailPage lên đỉnh stack',
    explanation:
      'TaskDetailPage nằm trên cùng nên hiển thị và nhận thao tác chạm. TaskListPage ở tầng dưới bị che kín nhưng KHÔNG bị dispose() — vị trí cuộn và State của nó vẫn nằm nguyên trong bộ nhớ.',
    disposed: [],
  },
};

const GR_LIST: StackEntry = {
  id: 'gr-list',
  name: 'TaskListScreen',
  routeLabel: "GoRoute(path: '/')",
  routeKind: 'page-backed',
  opaque: true,
  keptState: 'Danh sách công việc',
};

const GR_DETAIL: StackEntry = {
  id: 'gr-detail',
  name: 'TaskDetailScreen (#42)',
  routeLabel: "GoRoute(path: 'tasks/:id')",
  routeKind: 'page-backed',
  opaque: true,
  keptState: 'pathParam id=42 • tab=overview',
};

const GR_RENAME: StackEntry = {
  id: 'gr-rename',
  name: 'RenameTaskScreen',
  routeLabel: "push('/tasks/42/rename')",
  routeKind: 'page-backed',
  opaque: true,
  keptState: 'Đang nhập tiêu đề mới',
};

const GR_DIALOG: StackEntry = {
  id: 'gr-dialog',
  name: 'DeleteDialog',
  routeLabel: 'showDialog (pageless)',
  routeKind: 'pageless',
  opaque: false,
  keptState: 'Nền mờ bán trong suốt',
};

function createInitialGoRouterState(routeStructure: GoRouterMode = 'nested'): GoRouterSimState {
  const stack = routeStructure === 'nested' ? [GR_LIST, GR_DETAIL] : [GR_DETAIL];
  return {
    routeStructure,
    url: '/tasks/42?tab=overview',
    stack,
    event: {
      command: "context.go('/tasks/42?tab=overview')",
      subtitle:
        routeStructure === 'nested'
          ? 'Dựng stack [/, /tasks/42] và đổi URL'
          : 'Tuyến top-level → stack chỉ có [/tasks/42]',
      explanation:
        routeStructure === 'nested'
          ? 'GoRouter đối chiếu cây route lồng nhau (/ → tasks/:id), tự dựng đủ 2 tầng trong Navigator và cập nhật thanh địa chỉ trình duyệt.'
          : 'Vì /tasks/:id khai báo ngang hàng với /, GoRouter thay toàn bộ stack chỉ còn đúng 1 màn hình TaskDetailScreen. Thử bấm context.pop() để xem bẫy GoError.',
      disposed: [],
      urlChanged: 'updated',
    },
  };
}

function getLayerVisibility(
  stack: StackEntry[],
  indexFromBottom: number,
): 'top' | 'partial' | 'covered' {
  const topIndex = stack.length - 1;
  if (indexFromBottom === topIndex) return 'top';
  // Walk upward from this entry: if every entry above it is non-opaque (e.g. DialogRoute),
  // this layer remains partially visible behind the translucent barrier.
  for (let i = indexFromBottom + 1; i <= topIndex; i += 1) {
    if (stack[i].opaque) return 'covered';
  }
  return 'partial';
}

function StackColumn({
  stack,
  disposed,
  returnValue,
  showRouteKinds,
}: {
  stack: StackEntry[];
  disposed: string[];
  returnValue?: string;
  showRouteKinds: boolean;
}) {
  const reversed = [...stack].map((entry, indexFromBottom) => ({
    entry,
    indexFromBottom,
  })).reverse();

  return (
    <div className="flex flex-col items-stretch">
      <div className="relative rounded-2xl border border-indigo-500/35 bg-indigo-50/70 p-3.5 pt-7 dark:border-indigo-400/30 dark:bg-indigo-950/45">
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-indigo-600 px-3.5 py-1 text-xs font-semibold tracking-wide text-white shadow-sm dark:bg-indigo-500">
          Screen Stack ({stack.length})
        </div>

        <p className="mb-3 text-center text-[11px] font-medium text-indigo-800/80 dark:text-indigo-200/75">
          Navigator → Overlay (đỉnh ở trên cùng)
        </p>

        <div className="flex min-h-[210px] flex-col justify-end gap-2.5">
          {reversed.map(({ entry, indexFromBottom }) => {
            const visibility = getLayerVisibility(stack, indexFromBottom);
            const isTop = visibility === 'top';
            const isPartial = visibility === 'partial';
            const isDialog = !entry.opaque;

            return (
              <div
                key={`${entry.id}-${indexFromBottom}`}
                className={[
                  'relative rounded-xl border px-3.5 py-3 transition-all duration-200',
                  isTop && !isDialog
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md ring-2 ring-amber-400/80 dark:border-indigo-400 dark:bg-indigo-500 dark:ring-amber-300/80'
                    : '',
                  isTop && isDialog
                    ? 'border-dashed border-amber-500 bg-amber-500/15 text-fd-foreground shadow-sm ring-2 ring-amber-400/70 backdrop-blur-[2px] dark:border-amber-300 dark:bg-amber-400/20'
                    : '',
                  isPartial
                    ? 'border-indigo-400/70 bg-indigo-500/20 text-fd-foreground opacity-85 dark:border-indigo-400/50 dark:bg-indigo-500/25'
                    : '',
                  visibility === 'covered'
                    ? 'border-indigo-300/50 bg-indigo-200/40 text-fd-muted-foreground opacity-55 dark:border-indigo-500/25 dark:bg-indigo-900/35'
                    : '',
                ].join(' ')}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="font-mono text-xs font-bold sm:text-sm">
                    {entry.name}
                  </span>
                  <span
                    className={[
                      'rounded-md px-1.5 py-0.5 text-[10px] font-semibold',
                      isTop && !isDialog
                        ? 'bg-amber-400 text-slate-950'
                        : isTop && isDialog
                          ? 'bg-amber-500 text-slate-950'
                          : isPartial
                            ? 'bg-amber-500/20 text-amber-800 dark:text-amber-200'
                            : 'bg-black/10 text-fd-muted-foreground dark:bg-white/10',
                    ].join(' ')}
                  >
                    {isTop
                      ? isDialog
                        ? 'Đỉnh • Trong suốt'
                        : 'Đỉnh • Visible'
                      : isPartial
                        ? 'Thấy 1 phần'
                        : 'Bị che • State sống'}
                  </span>
                </div>

                <div
                  className={[
                    'mt-1 flex flex-wrap items-center justify-between gap-1 text-[11px]',
                    isTop && !isDialog
                      ? 'text-indigo-100'
                      : 'text-fd-muted-foreground',
                  ].join(' ')}
                >
                  <span className="font-mono">{entry.routeLabel}</span>
                  {showRouteKinds && (
                    <span
                      className={[
                        'rounded px-1.5 py-0.5 text-[10px] font-medium',
                        entry.routeKind === 'page-backed'
                          ? isTop && !isDialog
                            ? 'bg-white/20 text-white'
                            : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                          : 'bg-amber-500/20 text-amber-800 dark:text-amber-200',
                      ].join(' ')}
                    >
                      {entry.routeKind}
                    </span>
                  )}
                </div>

                <div
                  className={[
                    'mt-1 text-[11px]',
                    isTop && !isDialog
                      ? 'text-indigo-100/90'
                      : 'text-fd-muted-foreground',
                  ].join(' ')}
                >
                  {entry.keptState}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(disposed.length > 0 || returnValue) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-fd-border bg-fd-muted/40 px-3 py-2 text-xs">
          {disposed.length > 0 && (
            <span className="inline-flex items-center gap-1 font-medium text-rose-700 dark:text-rose-300">
              <span className="font-mono">dispose():</span>
              <span>{disposed.join(', ')}</span>
            </span>
          )}
          {returnValue && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-emerald-800 dark:text-emerald-200">
              Future trả về: {returnValue}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function VisibilityCallout({
  stack,
  event,
  showUrlStatus,
  url,
}: {
  stack: StackEntry[];
  event: LastEvent;
  showUrlStatus: boolean;
  url?: string;
}) {
  const top = stack[stack.length - 1];
  const hasVisibleBelow = stack.length > 1 && !top.opaque;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl border border-amber-500/45 bg-amber-50/80 p-3.5 dark:border-amber-400/35 dark:bg-amber-950/30">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="hidden text-base font-bold text-amber-600 lg:inline dark:text-amber-300"
          >
            ←
          </span>
          <span className="rounded-md bg-amber-500 px-2.5 py-1 text-xs font-bold text-slate-950">
            Màn hình đang hiển thị
          </span>
        </div>

        <p className="mt-2.5 font-mono text-sm font-bold text-fd-foreground">
          {top.name}
        </p>

        <p className="mt-1.5 text-xs leading-relaxed text-fd-foreground/90">
          {hasVisibleBelow
            ? 'Tầng đỉnh là DialogRoute (opaque: false), nên người dùng vừa thấy hộp thoại vừa nhìn xuyên qua lớp nền mờ thấy màn hình ngay bên dưới.'
            : 'Chỉ tầng trên cùng trong stack hiển thị trọn vẹn và nhận thao tác chạm. Các màn hình tầng dưới bị che kín nhưng vẫn còn sống trong RAM.'}
        </p>
      </div>

      {event.error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/50 bg-rose-50 p-3 text-xs text-rose-900 dark:border-rose-400/40 dark:bg-rose-950/40 dark:text-rose-100"
        >
          <p className="font-mono font-bold">{event.error}</p>
          <p className="mt-1 leading-relaxed">{event.explanation}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-fd-border bg-fd-muted/35 p-3 text-xs leading-relaxed text-fd-foreground/90">
          <p className="font-semibold text-fd-foreground">Chuyện gì vừa xảy ra?</p>
          <p className="mt-1">{event.explanation}</p>
        </div>
      )}

      {showUrlStatus && url && (
        <div className="rounded-xl border border-fd-border bg-fd-card p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-fd-foreground">Thanh địa chỉ Web</span>
            <span
              className={[
                'rounded px-1.5 py-0.5 text-[10px] font-semibold',
                event.urlChanged === 'updated'
                  ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                  : 'bg-slate-500/15 text-fd-muted-foreground',
              ].join(' ')}
            >
              {event.urlChanged === 'updated' ? 'Đã cập nhật URL' : 'URL giữ nguyên'}
            </span>
          </div>
          <p className="mt-1.5 truncate rounded bg-fd-muted/60 px-2 py-1 font-mono text-[11px] text-fd-foreground">
            https://app.example{url}
          </p>
        </div>
      )}
    </div>
  );
}

function NavigatorVisualizer() {
  const [state, setState] = useState<NavigatorState>(INITIAL_NAV_STATE);
  const { stack, event } = state;
  const top = stack[stack.length - 1];
  const canPop = stack.length > 1;
  const hasDetail = stack.some((s) => s.id === NAV_DETAIL.id);
  const hasEditor = stack.some((s) => s.id === NAV_EDITOR.id);
  const hasDialog = top.id === NAV_DIALOG.id;

  const pushDetail = () => {
    setState((prev) => ({
      stack: [...prev.stack, NAV_DETAIL],
      event: {
        command: 'Navigator.push()',
        subtitle: 'Đẩy TaskDetailPage lên đỉnh',
        explanation:
          'Navigator tạo một MaterialPageRoute mới và đặt lên đỉnh stack. Màn hình trước đó không bị hủy; State của nó vẫn giữ nguyên bên dưới.',
        disposed: [],
      },
    }));
  };

  const pushEditor = () => {
    setState((prev) => ({
      stack: [...prev.stack, NAV_EDITOR],
      event: {
        command: 'await Navigator.push<TaskItem>()',
        subtitle: 'Đẩy TaskEditorPage và chờ kết quả',
        explanation:
          'Màn hình gọi đang dừng tại await để chờ dữ liệu trả về. Cả TaskListPage và TaskDetailPage bên dưới đều vẫn sống trong stack.',
        disposed: [],
      },
    }));
  };

  const openDialog = () => {
    setState((prev) => ({
      stack: [...prev.stack, NAV_DIALOG],
      event: {
        command: 'showDialog()',
        subtitle: 'Đẩy DialogRoute (opaque: false)',
        explanation:
          'showDialog thực chất cũng là Navigator.push một Route đặc biệt có opaque: false lên cùng stack. Vì không che kín, tầng ngay dưới nó vẫn hiện mờ phía sau.',
        disposed: [],
      },
    }));
  };

  const popTop = () => {
    setState((prev) => {
      if (prev.stack.length <= 1) return prev;
      const removed = prev.stack[prev.stack.length - 1];
      const nextStack = prev.stack.slice(0, -1);
      const nextTop = nextStack[nextStack.length - 1];
      const returned =
        removed.id === NAV_EDITOR.id ? "TaskItem(title: 'Đã sửa')" : undefined;
      return {
        stack: nextStack,
        event: {
          command: returned ? 'Navigator.pop(updatedTask)' : 'Navigator.pop()',
          subtitle: `Gỡ ${removed.name} khỏi đỉnh`,
          explanation: `Navigator gỡ ${removed.name}, gọi dispose() để giải phóng tài nguyên của nó và để lộ lại ${nextTop.name} với nguyên State cũ.`,
          disposed: [removed.name],
          returnValue: returned,
        },
      };
    });
  };

  const replaceTop = () => {
    setState((prev) => {
      const removed = prev.stack[prev.stack.length - 1];
      const nextStack = [...prev.stack.slice(0, -1), NAV_DONE];
      return {
        stack: nextStack,
        event: {
          command: 'Navigator.pushReplacement()',
          subtitle: `Thay ${removed.name} bằng SavedPage`,
          explanation: `Tầng đỉnh cũ (${removed.name}) bị thay thế và dispose() ngay. Khi người dùng bấm Back ở SavedPage, app sẽ không quay lại ${removed.name} nữa.`,
          disposed: [removed.name],
        },
      };
    });
  };

  const resetToHome = () => {
    setState((prev) => {
      const removedNames = prev.stack
        .filter((item) => item.id !== NAV_HOME.id)
        .map((item) => item.name);
      return {
        stack: [NAV_HOME],
        event: {
          command: 'pushAndRemoveUntil(Home, (_) => false)',
          subtitle: 'Xóa sạch các tầng trên, chỉ giữ màn hình gốc',
          explanation:
            'Toàn bộ các Route phía trên đều bị gỡ và gọi dispose(). Đây là mẫu chuẩn khi đăng xuất hoặc hoàn tất quy trình thanh toán để người dùng không bấm Back ngược vào luồng cũ.',
          disposed: removedNames,
        },
      };
    });
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
      {/* Left column: active command + interactive buttons */}
      <div className="flex flex-col gap-3">
        <div className="rounded-xl border border-fuchsia-500/35 bg-fuchsia-50/80 p-3 dark:border-fuchsia-400/30 dark:bg-fuchsia-950/35">
          <div className="break-words font-mono text-xs font-bold leading-snug text-fuchsia-950 sm:text-sm dark:text-fuchsia-100">
            {event.command}
          </div>
          <div className="mt-1.5 inline-block rounded-md bg-fuchsia-600 px-2.5 py-1 text-[11px] font-semibold leading-snug text-white dark:bg-fuchsia-500">
            {event.subtitle}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
            Thử gọi lệnh Navigator
          </span>

          <button
            type="button"
            onClick={pushDetail}
            disabled={hasDetail || stack.length >= 4}
            className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-indigo-500 hover:bg-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-indigo-700 dark:text-indigo-300">
              push(TaskDetailPage)
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
              Mở chi tiết đè lên danh sách
            </span>
          </button>

          <button
            type="button"
            onClick={pushEditor}
            disabled={hasEditor || stack.length >= 4}
            className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-indigo-500 hover:bg-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-indigo-700 dark:text-indigo-300">
              push(TaskEditorPage)
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
              Mở màn hình sửa để chờ kết quả trả về
            </span>
          </button>

          <button
            type="button"
            onClick={openDialog}
            disabled={hasDialog || stack.length >= 4}
            className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-amber-500 hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-amber-700 dark:text-amber-300">
              showDialog(ConfirmDialog)
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
              Đẩy lớp bán trong suốt (opaque: false)
            </span>
          </button>

          <button
            type="button"
            onClick={replaceTop}
            disabled={!canPop || top.id === NAV_DONE.id}
            className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-violet-500 hover:bg-violet-500/10 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-violet-700 dark:text-violet-300">
              pushReplacement(SavedPage)
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
              Thay tầng đỉnh hiện tại (hủy tầng cũ)
            </span>
          </button>

          <button
            type="button"
            onClick={resetToHome}
            disabled={stack.length <= 1 && top.id === NAV_HOME.id}
            className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-rose-500 hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-rose-700 dark:text-rose-300">
              pushAndRemoveUntil(Home)
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
              Xóa sạch stack cũ về màn hình gốc
            </span>
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={popTop}
              disabled={!canPop}
              className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-rose-500 hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="block font-mono text-[11px] font-semibold leading-snug text-rose-700 dark:text-rose-300">
                pop()
              </span>
              <span className="block text-[10px] leading-snug text-fd-muted-foreground">
                Gỡ tầng đỉnh
              </span>
            </button>

            <button
              type="button"
              onClick={() => setState(INITIAL_NAV_STATE)}
              className="min-w-0 rounded-lg border border-fd-border bg-fd-muted/40 px-2.5 py-2 text-center text-[11px] font-medium text-fd-muted-foreground transition hover:bg-fd-muted hover:text-fd-foreground"
            >
              Đặt lại ví dụ
            </button>
          </div>
        </div>
      </div>

      {/* Center column: Screen Stack */}
      <StackColumn
        stack={stack}
        disposed={event.disposed}
        returnValue={event.returnValue}
        showRouteKinds={false}
      />

      {/* Right column: Currently visible screen & explanation */}
      <VisibilityCallout
        stack={stack}
        event={event}
        showUrlStatus={false}
      />
    </div>
  );
}

function GoRouterVisualizer() {
  const [state, setState] = useState<GoRouterSimState>(() =>
    createInitialGoRouterState('nested'),
  );
  const { routeStructure, url, stack, event } = state;
  const top = stack[stack.length - 1];
  const hasRename = stack.some((s) => s.id === GR_RENAME.id);
  const hasDialog = top.id === GR_DIALOG.id;

  const switchStructure = (nextMode: GoRouterMode) => {
    setState(createInitialGoRouterState(nextMode));
  };

  const goToHome = () => {
    setState((prev) => {
      const disposed = prev.stack
        .filter((item) => item.id !== GR_LIST.id)
        .map((item) => item.name);
      const hadPageless = prev.stack.some((item) => item.routeKind === 'pageless');
      return {
        ...prev,
        url: '/',
        stack: [GR_LIST],
        event: {
          command: "context.go('/')",
          subtitle: 'Thay toàn bộ stack thành [/]',
          explanation: hadPageless
            ? 'GoRouter thay stack còn mỗi TaskListScreen. Mọi pageless route (như DeleteDialog) nằm trên trang bị gỡ cũng tự động bị đóng theo.'
            : 'GoRouter đối chiếu URL / và rút gọn stack về đúng 1 tầng là TaskListScreen, đồng thời cập nhật thanh địa chỉ trình duyệt.',
          disposed,
          urlChanged: 'updated',
        },
      };
    });
  };

  const goToDetail = () => {
    setState((prev) => {
      const nextStack =
        prev.routeStructure === 'nested' ? [GR_LIST, GR_DETAIL] : [GR_DETAIL];
      const nextIds = new Set(nextStack.map((item) => item.id));
      const disposed = prev.stack
        .filter((item) => !nextIds.has(item.id))
        .map((item) => item.name);
      return {
        ...prev,
        url: '/tasks/42?tab=overview',
        stack: nextStack,
        event: {
          command: "context.go('/tasks/42?tab=overview')",
          subtitle:
            prev.routeStructure === 'nested'
              ? 'Dựng stack [/, /tasks/42] + đổi URL'
              : 'Thay stack chỉ còn [/tasks/42] + đổi URL',
          explanation:
            prev.routeStructure === 'nested'
              ? 'Vì tasks/:id là tuyến con của /, GoRouter dựng cả 2 tầng trong Navigator. Thanh địa chỉ Web đổi sang /tasks/42?tab=overview.'
              : 'Vì /tasks/:id là tuyến top-level ngang hàng với /, GoRouter bỏ TaskListScreen khỏi stack và chỉ dựng 1 tầng TaskDetailScreen.',
          disposed,
          urlChanged: 'updated',
        },
      };
    });
  };

  const pushRename = () => {
    setState((prev) => ({
      ...prev,
      stack: [...prev.stack, GR_RENAME],
      event: {
        command: "await context.push<String>('/tasks/42/rename')",
        subtitle: 'Đẩy thêm lên đỉnh • URL không đổi',
        explanation:
          'Khác với context.go(), lệnh context.push() giữ nguyên stack hiện tại và đẩy thêm RenameTaskScreen lên đỉnh để chờ kết quả trả về. Theo mặc định của go_router, thanh địa chỉ Web KHÔNG đổi.',
        disposed: [],
        urlChanged: 'unchanged',
      },
    }));
  };

  const openDialog = () => {
    setState((prev) => ({
      ...prev,
      stack: [...prev.stack, GR_DIALOG],
      event: {
        command: 'showDialog()',
        subtitle: 'Đẩy pageless route lên đỉnh stack',
        explanation:
          'DeleteDialog là pageless route do Navigator đẩy lên trên các page-backed route của GoRouter. Thử bấm context.go(\'/\') ngay bây giờ để thấy hộp thoại tự động bị đóng theo.',
        disposed: [],
        urlChanged: 'unchanged',
      },
    }));
  };

  const triggerDeepLink = () => {
    setState((prev) => {
      const nextStack =
        prev.routeStructure === 'nested' ? [GR_LIST, GR_DETAIL] : [GR_DETAIL];
      return {
        ...prev,
        url: '/tasks/42?tab=notes',
        stack: nextStack,
        event: {
          command: 'Deep link: /tasks/42?tab=notes',
          subtitle:
            prev.routeStructure === 'nested'
              ? 'Dựng sẵn stack cha [/, /tasks/42]'
              : 'Chỉ có 1 màn hình [/tasks/42] (không có tầng dưới!)',
          explanation:
            prev.routeStructure === 'nested'
              ? 'Dù người dùng nhảy thẳng từ email vào /tasks/42?tab=notes, GoRouter vẫn tự dựng sẵn TaskListScreen ở tầng dưới nên nút Back quay về danh sách an toàn.'
              : 'Với tuyến top-level, mở thẳng deep link tạo ra stack chỉ có 1 phần tử. context.canPop() lúc này là false — bấm context.pop() sẽ nổ GoError ngay.',
          disposed: [],
          urlChanged: 'updated',
        },
      };
    });
  };

  const popRoute = () => {
    setState((prev) => {
      if (prev.stack.length <= 1) {
        return {
          ...prev,
          event: {
            command: 'context.pop()',
            subtitle: 'Thất bại — stack chỉ còn 1 màn hình!',
            explanation:
              'context.canPop() đang là false vì không có trang nào ở tầng dưới để quay về. Cần khai báo tasks/:id làm tuyến con của / hoặc kiểm tra if (context.canPop()) context.pop() else context.go(\'/\').',
            disposed: [],
            urlChanged: 'unchanged',
            error: 'GoError: There is nothing to pop',
          },
        };
      }
      const removed = prev.stack[prev.stack.length - 1];
      const nextStack = prev.stack.slice(0, -1);
      const nextTop = nextStack[nextStack.length - 1];
      const returned =
        removed.id === GR_RENAME.id ? "'Hoàn thiện đặc tả API'" : undefined;
      const nextUrl =
        removed.id === GR_RENAME.id || removed.id === GR_DIALOG.id
          ? prev.url
          : nextTop.id === GR_LIST.id
            ? '/'
            : prev.url;
      const urlDidChange = nextUrl !== prev.url;

      return {
        ...prev,
        url: nextUrl,
        stack: nextStack,
        event: {
          command: returned ? 'context.pop(newTitle)' : 'context.pop()',
          subtitle: `Gỡ ${removed.name} khỏi đỉnh stack`,
          explanation: `Gỡ ${removed.name}, gọi dispose() và quay về ${nextTop.name}.${
            urlDidChange
              ? ' Vì tầng vừa gỡ là page-backed route tương ứng với URL, thanh địa chỉ cũng lùi về /.'
              : ' Thanh địa chỉ Web giữ nguyên.'
          }`,
          disposed: [removed.name],
          returnValue: returned,
          urlChanged: urlDidChange ? 'updated' : 'unchanged',
        },
      };
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top bar: Route structure toggle + mock browser URL bar */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-fd-border bg-fd-muted/35 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={popRoute}
            title="Giả lập bấm nút Back (context.pop)"
            className="shrink-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-1.5 text-xs font-semibold text-fd-foreground transition hover:border-indigo-500 hover:bg-indigo-500/10"
          >
            ← Back
          </button>
          <div className="min-w-0 flex-1 truncate rounded-lg border border-fd-border bg-fd-card px-3 py-1.5 font-mono text-xs text-fd-foreground">
            <span className="text-fd-muted-foreground">https://app.example</span>
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">
              {url}
            </span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Cấu trúc khai báo GoRoute"
          className="inline-flex shrink-0 rounded-lg border border-fd-border bg-fd-card p-0.5 text-[11px]"
        >
          <button
            type="button"
            onClick={() => switchStructure('nested')}
            aria-pressed={routeStructure === 'nested'}
            className={[
              'rounded-md px-2.5 py-1 font-medium transition',
              routeStructure === 'nested'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500'
                : 'text-fd-muted-foreground hover:text-fd-foreground',
            ].join(' ')}
          >
            Tuyến lồng nhau
          </button>
          <button
            type="button"
            onClick={() => switchStructure('top-level')}
            aria-pressed={routeStructure === 'top-level'}
            className={[
              'rounded-md px-2.5 py-1 font-medium transition',
              routeStructure === 'top-level'
                ? 'bg-amber-500 text-slate-950'
                : 'text-fd-muted-foreground hover:text-fd-foreground',
            ].join(' ')}
          >
            Top-level (thử bẫy)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Left column */}
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-fuchsia-500/35 bg-fuchsia-50/80 p-3 dark:border-fuchsia-400/30 dark:bg-fuchsia-950/35">
            <div className="break-words font-mono text-xs font-bold leading-snug text-fuchsia-950 dark:text-fuchsia-100">
              {event.command}
            </div>
            <div className="mt-1.5 inline-block rounded-md bg-fuchsia-600 px-2.5 py-1 text-[11px] font-semibold leading-snug text-white dark:bg-fuchsia-500">
              {event.subtitle}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-fd-muted-foreground">
              Thử điều hướng với go_router
            </span>

            <button
              type="button"
              onClick={goToDetail}
              className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-indigo-500 hover:bg-indigo-500/10"
            >
              <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-indigo-700 dark:text-indigo-300">
                context.go(&apos;/tasks/42?tab=overview&apos;)
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
                Thay stack theo cây route + cập nhật URL
              </span>
            </button>

            <button
              type="button"
              onClick={pushRename}
              disabled={hasRename || stack.length >= 4}
              className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-indigo-500 hover:bg-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-indigo-700 dark:text-indigo-300">
                context.push(&apos;/tasks/42/rename&apos;)
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
                Đẩy thêm trang lên đỉnh, URL Web giữ nguyên
              </span>
            </button>

            <button
              type="button"
              onClick={triggerDeepLink}
              className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-emerald-500 hover:bg-emerald-500/10"
            >
              <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-emerald-700 dark:text-emerald-300">
                Deep link: /tasks/42?tab=notes
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
                Mở thẳng từ email / trình duyệt vào tầng chi tiết
              </span>
            </button>

            <button
              type="button"
              onClick={openDialog}
              disabled={hasDialog || stack.length >= 4}
              className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-amber-500 hover:bg-amber-500/10 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-amber-700 dark:text-amber-300">
                showDialog(DeleteDialog)
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-fd-muted-foreground">
                Thêm pageless route lên trên page-backed route
              </span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={popRoute}
                className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-rose-500 hover:bg-rose-500/10"
              >
                <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-rose-700 dark:text-rose-300">
                  context.pop()
                </span>
                <span className="mt-0.5 block text-[10px] leading-snug text-fd-muted-foreground">
                  Gỡ đỉnh (hoặc nổ lỗi)
                </span>
              </button>

              <button
                type="button"
                onClick={goToHome}
                className="min-w-0 rounded-lg border border-fd-border bg-fd-card px-2.5 py-2 text-left text-xs font-medium text-fd-foreground transition hover:border-indigo-500 hover:bg-indigo-500/10"
              >
                <span className="block break-words font-mono text-[11px] font-semibold leading-snug text-indigo-700 dark:text-indigo-300">
                  context.go(&apos;/&apos;)
                </span>
                <span className="mt-0.5 block text-[10px] leading-snug text-fd-muted-foreground">
                  Về trang chủ
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Center column */}
        <StackColumn
          stack={stack}
          disposed={event.disposed}
          returnValue={event.returnValue}
          showRouteKinds={true}
        />

        {/* Right column */}
        <VisibilityCallout
          stack={stack}
          event={event}
          showUrlStatus={true}
          url={url}
        />
      </div>
    </div>
  );
}

export function NavigationStackVisualizer({
  mode = 'navigator',
}: {
  mode?: 'navigator' | 'go-router';
}) {
  const title =
    mode === 'navigator'
      ? 'Mô phỏng Screen Stack của Navigator (push, pop, dialog, replacement)'
      : 'Mô phỏng go_router điều khiển Screen Stack và thanh địa chỉ Web';

  return (
    <figure className="not-prose my-6 overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-xs">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/40 px-4 py-2.5">
        <span className="text-xs font-semibold text-fd-foreground sm:text-sm">
          {title}
        </span>
        <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
          Tương tác trực tiếp
        </span>
      </figcaption>
      <div className="p-4 sm:p-5">
        {mode === 'navigator' ? <NavigatorVisualizer /> : <GoRouterVisualizer />}
      </div>
    </figure>
  );
}
