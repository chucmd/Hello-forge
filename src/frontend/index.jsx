import React from 'react';
import ForgeReconciler, { Heading, Strong, Text, useProductContext } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const context = useProductContext();
  const spaceName = context?.extension?.space?.name;
  const spaceKey = context?.extension?.space?.key;
  const currentSpace = spaceName || spaceKey || 'Dang tai context...';
  const [spaceSummary, setSpaceSummary] = React.useState(null);
  const [errorMessage, setErrorMessage] = React.useState('');

  React.useEffect(() => {
    if (!spaceKey) {
      return;
    }

    const loadSpaceSummary = async () => {
      try {
        const data = await invoke('getSpaceSummary', { spaceKey });
        setSpaceSummary(data);
        setErrorMessage('');
      } catch (error) {
        setSpaceSummary(null);
        setErrorMessage(error instanceof Error ? error.message : 'Khong the tai thong tin space');
      }
    };

    loadSpaceSummary();
  }, [spaceKey]);

  return (
    <>
      <Heading size="large">Hello Forge: Space Page</Heading>
      <Text>
        Đây là trang Confluence Space Page được tạo bằng Forge UI Kit, dùng để giới thiệu
        app trong menu của từng Space.
      </Text>
      <Text>
        Space hiện tại: <Strong>{currentSpace}</Strong>
      </Text>
      {spaceSummary?.spaceId ? (
        <Text>
          Space ID từ API: <Strong>{spaceSummary.spaceId}</Strong>
        </Text>
      ) : null}
      {errorMessage ? <Text>Lỗi: {errorMessage}</Text> : null}
    </>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
