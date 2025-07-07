// components/ui/use-toast.ts
import * as React from "react"
import { v4 as uuid } from "uuid"

import { type ToastProps as ToastComponentProps, type ToastActionElement } from "@/components/ui/toast"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000 // Keep toasts longer for demo, adjust as needed

// Define the properties that a toast object managed by useToast will have
interface CustomToastProps extends ToastComponentProps {
  id: string;
  title?: string; // Changed from React.ReactNode to string
  description?: string; // Changed from React.ReactNode to string
  action?: ToastActionElement;
  variant?: "default" | "destructive" | "success";
}

type ToastsMap = Map<string, CustomToastProps>

type State = {
  toasts: CustomToastProps[]
}

type Action =
  | {
      type: "ADD_TOAST"
      toast: CustomToastProps
    }
  | {
      type: "UPDATE_TOAST"
      toast: CustomToastProps
    }
  | {
      type: "DISMISS_TOAST"
      toastId?: CustomToastProps["id"]
    }
  | {
      type: "REMOVE_TOAST"
      toastId?: CustomToastProps["id"]
    }

let memoryState: State = { toasts: [] }
const listeners: ((state: State) => void)[] = []

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }

    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      }

    case "DISMISS_TOAST":
      const { toastId } = action
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId ? { ...t, open: false } : t
        ),
      }
    case "REMOVE_TOAST":
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => listener(memoryState))
}

// The 'Toast' type for the useToast hook's parameter
// It should also reflect the string types for title and description
type Toast = Omit<CustomToastProps, "id">

function useToast() {
  const [state, setState] = React.useState<State>(memoryState)

  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [state])

  return {
    ...state,
    toast: React.useCallback((props: Toast) => {
      const id = uuid()

      const update = (props: CustomToastProps) =>
        dispatch({
          type: "UPDATE_TOAST",
          toast: { ...props, id },
        })

      const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

      dispatch({
        type: "ADD_TOAST",
        toast: {
          ...props,
          id,
          open: true,
          onOpenChange: (open) => {
            if (!open) dismiss()
          },
        },
      })

      setTimeout(() => {
        dispatch({ type: "REMOVE_TOAST", toastId: id });
      }, TOAST_REMOVE_DELAY);


      return {
        id: id,
        dismiss,
        update,
      }
    }, []),
  }
}

export { useToast, reducer }