import React, { Children, cloneElement, isValidElement, ReactNode } from 'react';
import { ScrollViewStyleReset } from 'expo-router/html';

function forceModuleScripts(children: ReactNode): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const element = child as React.ReactElement<any>;
    if (typeof element.type === 'string' && element.type.toLowerCase() === 'script') {
      return cloneElement(element, { type: 'module' });
    }
    if (element.props?.children) {
      return cloneElement(element, {
        children: forceModuleScripts(element.props.children),
      });
    }
    return element;
  });
}

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <title>Prime Form</title>
        <ScrollViewStyleReset />
      </head>
      <body>{forceModuleScripts(children)}</body>
    </html>
  );
}
