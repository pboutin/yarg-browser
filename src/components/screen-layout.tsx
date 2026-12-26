import classNames from "classnames";

interface Props {
  children: React.ReactNode;
  sidePanel?: React.ReactNode;
  className?: string;
}

const ScreenLayout = ({ children, sidePanel, className }: Props) => {
  return (
    <div className="flex h-full">
      <div className={classNames("flex-1 flex min-h-0 min-w-0", className)}>
        {children}
      </div>
      {sidePanel && (
        <div className="flex-1 max-w-(--sidebar-width) min-h-0 overflow-y-auto">
          {sidePanel}
        </div>
      )}
    </div>
  );
};

export default ScreenLayout;
