import { useEffect, useRef } from "react";
import { Button, Input, InputRef, Space, TableColumnType } from "antd";
import { AiOutlineSearch } from "react-icons/ai";
import Highlighter from "react-highlight-words";
import { columnSearchProps, DataIndex, SearchDropdownProps } from "../types";

const SearchDropdown: React.FC<SearchDropdownProps> = ({
  dataIndex,
  selectedKeys,
  setSelectedKeys,
  confirm,
  clearFilters,
  formRest,
  handleColumnSearch,
}) => {
  const inputRef = useRef<InputRef>(null);
  setTimeout(() => inputRef.current?.focus(), 100);
  const handleKeyDown = () => {
    handleColumnSearch && handleColumnSearch(selectedKeys as string[], confirm, dataIndex);
    confirm && confirm({ closeDropdown: true });
  };

  return (
    <div style={{ padding: 8 }} onKeyDown={(e) => e.stopPropagation()}>
      <Input
        ref={inputRef}
        placeholder={`Search ${dataIndex}`}
        value={selectedKeys[0]}
        onChange={(e) => setSelectedKeys(e.target.value ? [e.target.value] : [])}
        onPressEnter={handleKeyDown}
        style={{ marginBottom: 8, display: "block" }}
      />
      <Space style={{ display: "flex", flexDirection: "row-reverse" }}>
        <Button type="primary" onClick={handleKeyDown} size="small" style={{ width: 90 }}>
          Search
        </Button>
        <Button
          onClick={() => {
            clearFilters && formRest(clearFilters, dataIndex);
            confirm({ closeDropdown: true });
          }}
          size="small"
          style={{ width: 90 }}
        >
          Reset
        </Button>
      </Space>
    </div>
  );
};

export const getColumnSearchProps = (
  dataIndex: DataIndex,
  searchedColumn: string,
  searchTerms: any,
  handleColumnSearch: any,
  formRest: any,
): TableColumnType<columnSearchProps> => ({
  filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => {
    return (
      <SearchDropdown
        dataIndex={dataIndex}
        selectedKeys={selectedKeys as React.Key[]}
        setSelectedKeys={setSelectedKeys as (keys: React.Key[]) => void}
        confirm={confirm as (param?: { closeDropdown?: boolean }) => void}
        clearFilters={clearFilters}
        formRest={formRest}
        handleColumnSearch={handleColumnSearch}
      />
    );
  },
  filterIcon: (filtered: boolean) => (
    <AiOutlineSearch style={{ color: filtered ? "#1677ff" : undefined }} />
  ),
  render: (text: string) =>
    searchedColumn === dataIndex ? (
      <Highlighter
        highlightStyle={{ backgroundColor: "#ffc069", padding: 0 }}
        searchWords={[searchTerms[dataIndex] || ""]}
        autoEscape
        textToHighlight={text ? text.toString() : ""}
      />
    ) : (
      text
    ),
});
