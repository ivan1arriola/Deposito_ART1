"use client";

import {
  useId,
  useRef,
  useState,
  type JSX,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { ChevronDown } from "lucide-react";
import { Popover, PopoverTrigger } from "@/components/ui/Popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/Tooltip";
import { NavigationPopover } from "./NavigationPopover";

type NavigationGroupProps = {
  title: string;
  icon: JSX.Element;
  collapsed?: boolean;
  hasActiveChild?: boolean;
  highlighted?: boolean;
  children: ReactNode;
};

export function NavigationGroup({
  title,
  icon,
  collapsed,
  hasActiveChild,
  highlighted = false,
  children,
}: NavigationGroupProps) {
  const [openOverride, setOpenOverride] = useState<boolean | null>(null);
  const isOpen = openOverride ?? Boolean(hasActiveChild);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();

  const closePopover = (restoreFocus: boolean) => {
    setPopoverOpen(false);
    if (restoreFocus) {
      window.setTimeout(() => {
        triggerRef.current?.focus();
      }, 0);
    }
  };

  const handleGroupKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape") return;
    if (collapsed ? !popoverOpen : !isOpen) return;
    event.stopPropagation();
    if (collapsed) {
      if (popoverOpen) {
        closePopover(true);
      }
    } else if (isOpen) {
      setOpenOverride(false);
      triggerRef.current?.focus();
    }
  };

  const presentation = {
    title,
    icon,
    hasActiveChild,
    highlighted,
    children,
    triggerRef,
    panelId,
    handleGroupKeyDown,
  };

  return collapsed ? (
    <CollapsedGroup
      {...presentation}
      popoverOpen={popoverOpen}
      setPopoverOpen={setPopoverOpen}
      closePopover={closePopover}
    />
  ) : (
    <ExpandedGroup {...presentation} isOpen={isOpen} onToggle={() => setOpenOverride(!isOpen)} />
  );
}

type GroupPresentation = Omit<NavigationGroupProps, "collapsed"> & {
  triggerRef: RefObject<HTMLButtonElement | null>;
  panelId: string;
  handleGroupKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

function CollapsedGroup({
  title,
  icon,
  hasActiveChild,
  highlighted,
  children,
  triggerRef,
  panelId,
  handleGroupKeyDown,
  popoverOpen,
  setPopoverOpen,
  closePopover,
}: GroupPresentation & {
  popoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
  closePopover: (restoreFocus: boolean) => void;
}) {
  return (
    <div className="flex justify-center">
      <Popover
        open={popoverOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            closePopover(false);
          } else {
            setPopoverOpen(true);
          }
        }}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <button
                ref={triggerRef}
                type="button"
                aria-label={title}
                aria-expanded={popoverOpen}
                aria-controls={popoverOpen ? panelId : undefined}
                aria-haspopup="true"
                className={`inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-military-accent motion-reduce:transition-none ${
                  highlighted
                    ? "bg-military-action text-white"
                    : hasActiveChild
                      ? "bg-military-deep text-military-accent"
                      : "text-white hover:bg-military-action"
                }`}
              >
                {icon}
              </button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">{title}</TooltipContent>
        </Tooltip>

        <NavigationPopover
          id={panelId}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            closePopover(true);
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus();
          }}
        >
          <div onKeyDown={handleGroupKeyDown} role="region" aria-label={title}>
            <p className="mb-1 px-3 py-1 text-[1rem] font-semibold text-white">{title}</p>
            <div className="flex flex-col gap-1" onClick={() => closePopover(false)}>
              {children}
            </div>
          </div>
        </NavigationPopover>
      </Popover>
    </div>
  );
}

function ExpandedGroup({
  title,
  icon,
  hasActiveChild,
  highlighted,
  children,
  triggerRef,
  panelId,
  handleGroupKeyDown,
  isOpen,
  onToggle,
}: GroupPresentation & {
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="min-w-0" onKeyDown={handleGroupKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={onToggle}
        className={`flex min-h-12 w-full items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-left text-[1rem] text-white transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-military-accent motion-reduce:transition-none ${
          highlighted
            ? "bg-military-action font-semibold"
            : hasActiveChild
              ? "bg-military-deep font-semibold"
              : "font-normal hover:bg-military-action"
        }`}
      >
        {icon}
        <span className="min-w-0 flex-1">{title}</span>
        <ChevronDown
          className={`ml-auto h-4 w-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {isOpen ? (
        <div id={panelId} className="mt-1 flex flex-col gap-1">
          {children}
        </div>
      ) : null}
    </div>
  );
}
