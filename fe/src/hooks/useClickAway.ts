import { useEffect } from "react";
/**
 * useClickAway is a custom React hook that detects clicks outside of a specified element.
 * @param ref - The ref of the element to monitor for outside clicks.
 * @param onClickAway - Callback function to execute when a click outside the element is detected.
 *
 * @example
 * const dropdownRef = useRef<HTMLDivElement>(null!);
 * useClickAway(dropdownRef, () => setIsOpen(false));
 * setIsOpen(false) is called when a click occurs outside the dropdownRef element.
 *
 * <div ref={dropdownRef} className="relative">
 *   <Button onClick={() => setIsOpen(!isOpen)}>Toggle Dropdown</Button>
 *
 *
 * </div>
 **/
export function useClickAway(
  ref: React.RefObject<HTMLElement>,
  onClickAway: () => void
) {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClickAway();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, [ref, onClickAway]);
}











