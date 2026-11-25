cmake_minimum_required(VERSION 3.10)

project(SistemaReservas CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(include)

set(SOURCES
    main.cpp
    src/services/ConjuntoReservas.cpp
    src/services/FEconnection.cpp
    src/services/DBManager.cpp
    src/services/AuthManager.cpp
    src/services/ConjuntoTurmas.cpp
    src/services/ConjuntoSalas.cpp
    src/services/ConjuntoUsuarios.cpp
)

add_executable(servidor ${SOURCES})

find_package(Threads REQUIRED)
target_link_libraries(servidor PRIVATE Threads::Threads mysqlcppconn)
