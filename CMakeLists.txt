cmake_minimum_required(VERSION 3.10)

project(SistemaReservas CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

set(SOURCES
    main.cpp
    src/services/ConjuntoReservas.cpp
    src/services/FEconnection.cpp
    src/database/Database.cpp
)

add_executable(servidor ${SOURCES})

find_package(Threads REQUIRED)

find_package(PkgConfig REQUIRED)
pkg_check_modules(MARIADB REQUIRED libmariadb)

target_include_directories(servidor PRIVATE ${MARIADB_INCLUDE_DIRS})
target_link_libraries(servidor PRIVATE Threads::Threads ${MARIADB_LIBRARIES})